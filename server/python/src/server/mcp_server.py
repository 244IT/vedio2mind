import asyncio
import os
import sys
from mcp.server import Server, NotificationOptions
from mcp.server.models import InitializationOptions
import mcp.types as types
import mcp.server.stdio
from ..downloader.downloader import AudioDownloader
from ..transcriber.transcriber import Transcriber
from ..mindmap.generator import MindmapGenerator
from ..llm.summarizer import Summarizer
from ..workflow.pipeline import Bili2MindPipeline
from ..utils.logger import logger
from ..utils.constants import OUTPUT_DIR
from ..config import video_config

server = Server("vedio2mind")

downloader = AudioDownloader()
transcriber = Transcriber()
mindmap_generator = MindmapGenerator()
summarizer = Summarizer()
pipeline = Bili2MindPipeline()

@server.list_tools()
async def handle_list_tools() -> list[types.Tool]:
    return [
        types.Tool(
            name="process_bilibili_video",
            description="全自动处理B站视频：下载->转写->总结->导图。支持断点续传，智能跳过已完成步骤。如未提供URL，将使用环境变量VIDEO_URL。",
            inputSchema={
                "type": "object",
                "properties": {
                    "url": {"type": "string", "description": "B站视频链接（可选，默认使用VIDEO_URL环境变量）"},
                },
                "required": [],
            },
        ),
        types.Tool(
            name="process_bilibili_batch",
            description="批量处理多个B站视频。支持并发处理，可控制并发数量。如未提供URL列表，将使用环境变量VIDEO_URLS。",
            inputSchema={
                "type": "object",
                "properties": {
                    "urls": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "B站视频链接列表（可选，默认使用VIDEO_URLS环境变量）"
                    },
                    "concurrency": {
                        "type": "integer",
                        "description": "并发处理数量（可选，默认3）",
                        "default": 3
                    },
                },
                "required": [],
            },
        ),
        types.Tool(
            name="download_audio",
            description="从B站视频链接下载音频（MP3格式）。优化了下载参数，支持自动重试。",
            inputSchema={
                "type": "object",
                "properties": {
                    "url": {"type": "string", "description": "B站视频链接"},
                },
                "required": ["url"],
            },
        ),
        types.Tool(
            name="transcribe_audio",
            description="将音频文件转写为结构化Markdown文本（带时间戳）。",
            inputSchema={
                "type": "object",
                "properties": {
                    "audio_path": {"type": "string", "description": "音频文件路径"},
                    "model_size": {"type": "string", "description": "Whisper模型大小 (tiny/base/small/medium/large)", "default": "base"},
                },
                "required": ["audio_path"],
            },
        ),
        types.Tool(
            name="summarize_content",
            description="使用 LLM (DeepSeek/Ollama) 总结文本内容并生成思维导图结构。",
            inputSchema={
                "type": "object",
                "properties": {
                    "text": {"type": "string", "description": "需要总结的文本内容"},
                },
                "required": ["text"],
            },
        ),
        types.Tool(
            name="generate_mindmap",
            description="将Markdown文本转换为思维导图图片（PNG格式）。支持自动识别层级结构。",
            inputSchema={
                "type": "object",
                "properties": {
                    "text": {"type": "string", "description": "Markdown格式的文本内容"},
                    "output_path": {"type": "string", "description": "输出图片路径（可选）"},
                },
                "required": ["text"],
            },
        ),
    ]

@server.call_tool()
async def handle_call_tool(
    name: str, arguments: dict | None
) -> list[types.TextContent]:
    try:
        if name == "process_bilibili_video":
            return await handle_process_video(arguments)
        elif name == "process_bilibili_batch":
            return await handle_process_batch(arguments)
        elif name == "download_audio":
            return await handle_download_audio(arguments)
        elif name == "transcribe_audio":
            return await handle_transcribe_audio(arguments)
        elif name == "summarize_content":
            return await handle_summarize_content(arguments)
        elif name == "generate_mindmap":
            return await handle_generate_mindmap(arguments)
        else:
            raise ValueError(f"Unknown tool: {name}")
    except Exception as e:
        logger.error(f"Error handling tool {name}: {str(e)}")
        return [types.TextContent(type="text", text=f"Error: {str(e)}")]

async def handle_process_video(arguments: dict) -> list[types.TextContent]:
    url = arguments.get("url") or video_config.url
    
    if not url:
        return [
            types.TextContent(
                type="text",
                text="Error: No video URL provided. Please provide a URL or set VIDEO_URL in .env file."
            )
        ]
    
    result = await pipeline.run(url)
    
    if result.get('status') in ['success', 'skipped_all']:
        return [
            types.TextContent(
                type="text",
                text=f"处理成功！\n最终导图：{result.get('final_path')}\n\n中间文件：\n- 音频：{result['files']['audio']}\n- 转写：{result['files']['transcript']}\n- 总结：{result['files']['summary']}"
            )
        ]
    else:
        return [
            types.TextContent(
                type="text",
                text=f"处理失败：{result.get('error')}"
            )
        ]

async def handle_process_batch(arguments: dict) -> list[types.TextContent]:
    import asyncio
    
    urls = arguments.get("urls") or video_config.urls
    concurrency = arguments.get("concurrency", 3)
    
    if not urls:
        return [
            types.TextContent(
                type="text",
                text="Error: No video URLs provided. Please provide URLs or set VIDEO_URLS in .env file."
            )
        ]
    
    semaphore = asyncio.Semaphore(concurrency)
    results = []
    completed = 0
    failed = 0
    
    async def process_single_url(url: str):
        nonlocal completed, failed
        async with semaphore:
            try:
                result = await pipeline.run(url)
                if result.get('status') in ['success', 'skipped_all']:
                    completed += 1
                    return {
                        "url": url,
                        "status": "success",
                        "final_path": result.get('final_path'),
                        "files": result.get('files', {})
                    }
                else:
                    failed += 1
                    return {
                        "url": url,
                        "status": "failed",
                        "error": result.get('error', 'Unknown error')
                    }
            except Exception as e:
                failed += 1
                return {
                    "url": url,
                    "status": "failed",
                    "error": str(e)
                }
    
    tasks = [process_single_url(url) for url in urls]
    results = await asyncio.gather(*tasks)
    
    success_count = sum(1 for r in results if r['status'] == 'success')
    failed_count = sum(1 for r in results if r['status'] == 'failed')
    
    summary_lines = [
        f"批量处理完成！",
        f"总计: {len(urls)} 个视频",
        f"成功: {success_count} 个",
        f"失败: {failed_count} 个",
        "",
        "详细结果:"
    ]
    
    for i, result in enumerate(results, 1):
        if result['status'] == 'success':
            summary_lines.append(f"\n{i}. {result['url']}")
            summary_lines.append(f"   状态: 成功")
            summary_lines.append(f"   导图: {result.get('final_path', 'N/A')}")
        else:
            summary_lines.append(f"\n{i}. {result['url']}")
            summary_lines.append(f"   状态: 失败")
            summary_lines.append(f"   错误: {result.get('error', 'Unknown error')}")
    
    return [
        types.TextContent(
            type="text",
            text="\n".join(summary_lines)
        )
    ]

async def handle_download_audio(arguments: dict) -> list[types.TextContent]:
    url = arguments.get("url")
    if not url:
        raise ValueError("Missing url")

    result = await downloader.download(url)
    
    return [
        types.TextContent(
            type="text",
            text=f"音频下载完成！\n标题：{result['title']}\n保存路径：{result['audio_path']}"
        )
    ]

async def handle_transcribe_audio(arguments: dict) -> list[types.TextContent]:
    audio_path = arguments.get("audio_path")
    if not audio_path:
        raise ValueError("Missing audio_path")
    
    audio_dir = os.path.dirname(audio_path)
    transcript_path = os.path.join(audio_dir, "transcript.txt")

    full_text = await transcriber.transcribe(audio_path)
    
    with open(transcript_path, "w", encoding="utf-8") as f:
        f.write(full_text)

    return [
        types.TextContent(
            type="text",
            text=f"转写完成（已转换为简体中文，去除标点，换行分隔）：\n{full_text[:500]}...\n\n完整文件路径：{transcript_path}"
        )
    ]

async def handle_summarize_content(arguments: dict) -> list[types.TextContent]:
    text = arguments.get("text")
    if not text:
        raise ValueError("Missing text")
    
    summary = await summarizer.summarize(text)
    
    return [
        types.TextContent(
            type="text",
            text=f"总结完成：\n\n{summary}"
        )
    ]

async def handle_generate_mindmap(arguments: dict) -> list[types.TextContent]:
    text = arguments.get("text")
    output_path = arguments.get("output_path")
    
    if not text:
        raise ValueError("Missing text content")

    if not output_path:
        import datetime
        timestamp = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
        output_dir = OUTPUT_DIR / f"mindmap-{timestamp}"
        output_dir.mkdir(parents=True, exist_ok=True)
        output_path = str(output_dir / "mindmap.png")
    else:
        os.makedirs(os.path.dirname(output_path), exist_ok=True)

    await mindmap_generator.generate(text, output_path)

    return [
        types.TextContent(
            type="text",
            text=f"思维导图图片已生成：{output_path}"
        )
    ]

async def main():
    async with mcp.server.stdio.stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            InitializationOptions(
                server_name="bili-to-mindmap",
                server_version="0.1.0",
                capabilities=server.get_capabilities(
                    notification_options=NotificationOptions(),
                    experimental_capabilities={},
                ),
            ),
        )

if __name__ == "__main__":
    asyncio.run(main())
