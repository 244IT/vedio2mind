import os
import uvicorn
import json
import asyncio
import uuid
from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel
from pathlib import Path
from typing import Dict, List, Optional
from collections import defaultdict
from contextlib import asynccontextmanager

from ..workflow.pipeline import Bili2MindPipeline
from ..utils.constants import OUTPUT_DIR
from ..utils.logger import logger
from ..config import video_config

MAX_CONCURRENT_TASKS = int(os.getenv("MAX_CONCURRENT_TASKS", "3"))
task_semaphore = asyncio.Semaphore(MAX_CONCURRENT_TASKS)

task_progress: Dict[str, List[dict]] = defaultdict(list)
task_results: Dict[str, dict] = {}
batch_tasks: Dict[str, dict] = {}

class VideoRequest(BaseModel):
    url: Optional[str] = None

class BatchRequest(BaseModel):
    urls: Optional[List[str]] = None
    concurrency: Optional[int] = None

class ImageRequest(BaseModel):
    url: str

class HealthResponse(BaseModel):
    status: str
    version: str
    whisper_model: str
    llm_provider: str
    llm_model: str

class ErrorResponse(BaseModel):
    error: str
    detail: str
    request_id: str

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Application starting up...")

    if video_config.auto_start and video_config.has_urls():
        logger.info(f"Auto-starting batch processing for {len(video_config.urls)} videos")
        asyncio.create_task(process_batch_internal(video_config.urls))

    yield

    logger.info("Application shutting down...")
    from ..mindmap.generator import BrowserManager
    await BrowserManager.close()

app = FastAPI(
    title="Bili2Mind API",
    description="视频转思维导图 API 接口",
    version="1.0.0",
    lifespan=lifespan
)

raw_origins = os.getenv("CORS_ORIGINS", "")
ALLOWED_ORIGINS = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
allow_credentials = True
if not ALLOWED_ORIGINS or "*" in ALLOWED_ORIGINS:
    ALLOWED_ORIGINS = ["*"]
    allow_credentials = False

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

if not OUTPUT_DIR.exists():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

app.mount("/files", StaticFiles(directory=OUTPUT_DIR), name="files")

def convert_path_to_url(file_path: str) -> str:
    try:
        path_obj = Path(file_path)
        relative_path = path_obj.relative_to(OUTPUT_DIR)
        return f"/files/{relative_path.as_posix()}"
    except ValueError:
        return file_path

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    request_id = str(uuid.uuid4())
    logger.error(f"Global exception [{request_id}]: {exc}", exc_info=True)

    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "detail": str(exc),
            "request_id": request_id
        }
    )

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    request_id = str(uuid.uuid4())

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "detail": exc.detail,
            "request_id": request_id
        }
    )

@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health_check():
    from ..config import whisper_config, default_config

    return HealthResponse(
        status="healthy",
        version="1.0.0",
        whisper_model=whisper_config.model,
        llm_provider=default_config.provider,
        llm_model=default_config.model
    )

@app.get("/", tags=["System"])
async def root():
    return {
        "name": "Bili2Mind API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }

@app.post("/process-video")
async def process_video(request: VideoRequest):
    video_url = request.url or video_config.url

    if not video_url:
        raise HTTPException(status_code=400, detail="No video URL provided. Set VIDEO_URL in .env or pass url parameter.")

    logger.info(f"Processing video: {video_url}")

    async with task_semaphore:
        pipeline = Bili2MindPipeline()

        try:
            result = await pipeline.run(video_url)

            if result.get("status") == "error":
                raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))

            response_data = {
                "status": result.get("status", "success"),
                "message": "Processing completed!",
                "data": {
                    "files": {}
                }
            }

            if "files" in result:
                for key, path in result["files"].items():
                    response_data["data"]["files"][key] = convert_path_to_url(path)

            if "final_path" in result:
                response_data["data"]["final_path"] = convert_path_to_url(result["final_path"])

            return response_data

        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Process video error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

@app.post("/process-video-stream")
async def process_video_stream(request: VideoRequest):
    video_url = request.url or video_config.url

    if not video_url:
        raise HTTPException(status_code=400, detail="No video URL provided. Set VIDEO_URL in .env or pass url parameter.")

    task_id = str(uuid.uuid4())
    logger.info(f"Stream processing: {video_url}, task_id: {task_id}")

    task_progress[task_id] = []
    task_results[task_id] = {"status": "pending"}

    async def event_generator():
        try:
            yield f"data: {json.dumps({'type': 'connected', 'task_id': task_id})}\n\n"

            progress_queue = asyncio.Queue()

            async def progress_callback(progress_data: dict):
                progress_data['task_id'] = task_id
                task_progress[task_id].append(progress_data)
                await progress_queue.put(progress_data)

            async def run_pipeline():
                async with task_semaphore:
                    pipeline = Bili2MindPipeline(progress_callback=progress_callback)
                    return await pipeline.run(video_url)

            pipeline_task = asyncio.create_task(run_pipeline())

            while not pipeline_task.done():
                try:
                    progress_data = await asyncio.wait_for(
                        progress_queue.get(),
                        timeout=0.5
                    )
                    yield f"data: {json.dumps(progress_data)}\n\n"
                except asyncio.TimeoutError:
                    yield f": heartbeat\n\n"
                    continue

            result = pipeline_task.result()
            task_results[task_id] = result

            while not progress_queue.empty():
                progress_data = await progress_queue.get()
                yield f"data: {json.dumps(progress_data)}\n\n"

            final_event = {
                "type": "completed",
                "task_id": task_id,
                "status": result.get("status", "success"),
                "message": "Processing completed!",
                "data": {
                    "files": {}
                }
            }

            if "files" in result:
                for key, path in result["files"].items():
                    final_event["data"]["files"][key] = convert_path_to_url(path)

            if "final_path" in result:
                final_event["data"]["final_path"] = convert_path_to_url(result["final_path"])

            if result.get("status") == "error":
                final_event["type"] = "error"
                final_event["error"] = result.get("error", "Unknown error")

            yield f"data: {json.dumps(final_event)}\n\n"

        except Exception as e:
            logger.error(f"Stream processing error: {e}")
            error_event = {
                "type": "error",
                "task_id": task_id,
                "error": str(e)
            }
            yield f"data: {json.dumps(error_event)}\n\n"
        finally:
            if task_id in task_progress:
                del task_progress[task_id]
            if task_id in task_results:
                del task_results[task_id]

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )

@app.get("/progress/{task_id}")
async def get_progress(task_id: str):
    if task_id not in task_progress and task_id not in task_results:
        raise HTTPException(status_code=404, detail="Task not found")

    return {
        "task_id": task_id,
        "progress": task_progress.get(task_id, []),
        "result": task_results.get(task_id)
    }

async def process_single_task(url: str, batch_id: str, task_id: str, progress_queue: asyncio.Queue):
    async def progress_callback(progress_data: dict):
        progress_data['batch_id'] = batch_id
        progress_data['task_id'] = task_id
        progress_data['url'] = url
        await progress_queue.put(progress_data)

    async with task_semaphore:
        pipeline = Bili2MindPipeline(progress_callback=progress_callback)
        result = await pipeline.run(url)

        if "files" in result:
            for key, path in result["files"].items():
                result["files"][key] = convert_path_to_url(path)
        if "final_path" in result:
            result["final_path"] = convert_path_to_url(result["final_path"])

        return result

async def process_batch_internal(urls: List[str], batch_id: str = None, concurrency: int = None) -> str:
    if batch_id is None:
        batch_id = str(uuid.uuid4())

    effective_concurrency = concurrency or MAX_CONCURRENT_TASKS
    semaphore = asyncio.Semaphore(effective_concurrency)

    batch_tasks[batch_id] = {
        "total": len(urls),
        "completed": 0,
        "failed": 0,
        "status": "processing",
        "tasks": {}
    }

    for i, url in enumerate(urls):
        task_id = str(uuid.uuid4())
        batch_tasks[batch_id]["tasks"][task_id] = {
            "url": url,
            "status": "pending",
            "progress": 0,
            "result": None
        }

    return batch_id

@app.post("/process-batch")
async def process_batch(request: BatchRequest):
    urls = request.urls or video_config.urls

    if not urls:
        raise HTTPException(status_code=400, detail="No video URLs provided. Set VIDEO_URLS in .env or pass urls parameter.")

    batch_id = str(uuid.uuid4())
    concurrency = request.concurrency or MAX_CONCURRENT_TASKS

    batch_tasks[batch_id] = {
        "total": len(urls),
        "completed": 0,
        "failed": 0,
        "status": "processing",
        "tasks": {}
    }

    tasks_info = []
    for url in urls:
        task_id = str(uuid.uuid4())
        batch_tasks[batch_id]["tasks"][task_id] = {
            "url": url,
            "status": "pending",
            "progress": 0,
            "result": None
        }
        tasks_info.append({
            "task_id": task_id,
            "url": url,
            "status": "pending"
        })

    logger.info(f"Batch processing started: batch_id={batch_id}, total={len(urls)}, concurrency={concurrency}")

    return {
        "batch_id": batch_id,
        "total": len(urls),
        "concurrency": concurrency,
        "tasks": tasks_info
    }

@app.post("/process-batch-stream")
async def process_batch_stream(request: BatchRequest):
    urls = request.urls or video_config.urls

    if not urls:
        raise HTTPException(status_code=400, detail="No video URLs provided. Set VIDEO_URLS in .env or pass urls parameter.")

    batch_id = str(uuid.uuid4())
    concurrency = request.concurrency or MAX_CONCURRENT_TASKS

    batch_tasks[batch_id] = {
        "total": len(urls),
        "completed": 0,
        "failed": 0,
        "status": "processing",
        "tasks": {}
    }

    for url in urls:
        task_id = str(uuid.uuid4())
        batch_tasks[batch_id]["tasks"][task_id] = {
            "url": url,
            "status": "pending",
            "progress": 0,
            "result": None
        }

    async def batch_event_generator():
        progress_queue = asyncio.Queue()

        try:
            yield f"data: {json.dumps({'type': 'batch_started', 'batch_id': batch_id, 'total': len(urls), 'concurrency': concurrency})}\n\n"

            for task_id, task_info in batch_tasks[batch_id]["tasks"].items():
                yield f"data: {json.dumps({'type': 'task_created', 'batch_id': batch_id, 'task_id': task_id, 'url': task_info['url'], 'status': 'pending'})}\n\n"

            async def process_task(task_id: str, url: str):
                async def progress_callback(progress_data: dict):
                    progress_data['batch_id'] = batch_id
                    progress_data['task_id'] = task_id
                    progress_data['url'] = url
                    batch_tasks[batch_id]["tasks"][task_id]["progress"] = progress_data.get("progress", 0)
                    batch_tasks[batch_id]["tasks"][task_id]["status"] = progress_data.get("status", "processing")
                    await progress_queue.put(progress_data)

                async with task_semaphore:
                    try:
                        pipeline = Bili2MindPipeline(progress_callback=progress_callback)
                        result = await pipeline.run(url)

                        if "files" in result:
                            for key, path in result["files"].items():
                                result["files"][key] = convert_path_to_url(path)
                        if "final_path" in result:
                            result["final_path"] = convert_path_to_url(result["final_path"])

                        batch_tasks[batch_id]["tasks"][task_id]["result"] = result
                        batch_tasks[batch_id]["tasks"][task_id]["status"] = "completed"
                        batch_tasks[batch_id]["completed"] += 1

                        await progress_queue.put({
                            "type": "task_completed",
                            "batch_id": batch_id,
                            "task_id": task_id,
                            "url": url,
                            "status": "completed",
                            "result": result
                        })
                    except Exception as e:
                        batch_tasks[batch_id]["tasks"][task_id]["status"] = "failed"
                        batch_tasks[batch_id]["tasks"][task_id]["error"] = str(e)
                        batch_tasks[batch_id]["failed"] += 1

                        await progress_queue.put({
                            "type": "task_failed",
                            "batch_id": batch_id,
                            "task_id": task_id,
                            "url": url,
                            "status": "failed",
                            "error": str(e)
                        })

            tasks = [
                process_task(task_id, task_info["url"])
                for task_id, task_info in batch_tasks[batch_id]["tasks"].items()
            ]

            all_tasks = asyncio.gather(*tasks, return_exceptions=True)

            while not all_tasks.done():
                try:
                    progress_data = await asyncio.wait_for(
                        progress_queue.get(),
                        timeout=0.5
                    )
                    yield f"data: {json.dumps(progress_data)}\n\n"
                except asyncio.TimeoutError:
                    yield f": heartbeat\n\n"
                    continue

            await all_tasks

            while not progress_queue.empty():
                progress_data = await progress_queue.get()
                yield f"data: {json.dumps(progress_data)}\n\n"

            batch_tasks[batch_id]["status"] = "completed"

            final_event = {
                "type": "batch_completed",
                "batch_id": batch_id,
                "total": batch_tasks[batch_id]["total"],
                "completed": batch_tasks[batch_id]["completed"],
                "failed": batch_tasks[batch_id]["failed"],
                "tasks": [
                    {
                        "task_id": task_id,
                        "url": task_info["url"],
                        "status": task_info["status"],
                        "result": task_info.get("result"),
                        "error": task_info.get("error")
                    }
                    for task_id, task_info in batch_tasks[batch_id]["tasks"].items()
                ]
            }

            yield f"data: {json.dumps(final_event)}\n\n"

        except Exception as e:
            logger.error(f"Batch processing error: {e}")
            yield f"data: {json.dumps({'type': 'batch_error', 'batch_id': batch_id, 'error': str(e)})}\n\n"
        finally:
            if batch_id in batch_tasks:
                del batch_tasks[batch_id]

    return StreamingResponse(
        batch_event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )

@app.get("/batch/{batch_id}")
async def get_batch_status(batch_id: str):
    if batch_id not in batch_tasks:
        raise HTTPException(status_code=404, detail="Batch not found")

    batch = batch_tasks[batch_id]

    return {
        "batch_id": batch_id,
        "total": batch["total"],
        "completed": batch["completed"],
        "failed": batch["failed"],
        "status": batch["status"],
        "tasks": [
            {
                "task_id": task_id,
                "url": task_info["url"],
                "status": task_info["status"],
                "progress": task_info["progress"],
                "result": task_info.get("result"),
                "error": task_info.get("error")
            }
            for task_id, task_info in batch["tasks"].items()
        ]
    }

@app.post("/process-image")
async def process_image(request: ImageRequest):
    logger.info(f"Processing image: {request.url}")

    await asyncio.sleep(1)

    return {
        "status": "success",
        "message": "Image processing completed!",
        "data": {
            "image_info": {
                "url": request.url,
                "width": 1920,
                "height": 1080,
                "format": "JPEG"
            },
            "analysis": "This is a mock response",
            "tags": ["AI", "Image", "Test", "Bili2Mind"]
        }
    }

def start_server(host: str = "0.0.0.0", port: int = 8000):
    logger.info(f"Starting server on {host}:{port}")
    uvicorn.run(app, host=host, port=port)

if __name__ == "__main__":
    start_server()
