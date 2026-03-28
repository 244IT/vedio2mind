import asyncio
import os
from pathlib import Path
from typing import Optional, Callable, AsyncGenerator
import datetime
import traceback
import json

from ..downloader.downloader import AudioDownloader
from ..transcriber.transcriber import Transcriber
from ..mindmap.generator import MindmapGenerator, BrowserManager
from ..llm.summarizer import Summarizer
from ..utils.logger import logger
from ..utils.monitor import PerformanceMonitor

class Bili2MindPipeline:
    def __init__(self, progress_callback: Optional[Callable] = None):
        self.downloader = AudioDownloader()
        self.transcriber = Transcriber()
        self.mindmap_gen = MindmapGenerator()
        self.summarizer = Summarizer()
        self.progress_callback = progress_callback

    async def emit_progress(self, step: str, status: str, progress: int = 0, message: str = ""):
        if self.progress_callback:
            await self.progress_callback({
                "step": step,
                "status": status,
                "progress": progress,
                "message": message,
                "timestamp": datetime.datetime.now().isoformat()
            })

    def _get_target_file(self, directory: Path, prefix: str, extension: str, current_ts: str) -> tuple[Path, bool]:
        candidates = list(directory.glob(f"{prefix}*{extension}"))
        new_filename = f"{prefix}_{current_ts}{extension}"
        new_path = directory / new_filename
        
        if candidates:
            candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
            existing_file = candidates[0]
            
            if existing_file.name == new_filename:
                 return existing_file, True
                 
            try:
                existing_file.rename(new_path)
                logger.info(f"Updated timestamp: {existing_file.name} -> {new_path.name}")
                return new_path, True
            except Exception as e:
                logger.warning(f"Failed to rename {existing_file}: {e}")
                return existing_file, True
                
        return new_path, False

    async def run(self, video_url: str) -> dict:
        PerformanceMonitor.start_monitoring()
        try:
            result = {}
            current_ts = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
            
            logger.info("-" * 50)
            logger.info(f"Step 1: Downloading audio from {video_url}...")
            
            await self.emit_progress("download", "processing", 0, "开始下载视频音频...")
            
            try:
                download_result = await self.downloader.download(video_url)
                result['download'] = download_result
                logger.info("Download result:")
                logger.info(f"音频下载完成！\n标题：{download_result['title']}\n保存路径：{download_result['audio_path']}")
                
                await self.emit_progress("download", "completed", 100, f"下载完成: {download_result['title']}")
                
                audio_path_str = download_result["audio_path"]
                output_dir = Path(audio_path_str).parent
                result['output_dir'] = str(output_dir)
                
                audio_path, audio_exists = self._get_target_file(output_dir, "01_audio", ".mp3", current_ts)
                audio_path_str = str(audio_path)
                download_result["audio_path"] = audio_path_str
                
                transcript_path, transcript_exists = self._get_target_file(output_dir, "02_transcript", ".md", current_ts)
                summary_path, summary_exists = self._get_target_file(output_dir, "03_summary", ".md", current_ts)
                png_path, png_exists = self._get_target_file(output_dir, "04_mindmap", ".png", current_ts)
                
                result['files'] = {
                    'audio': str(audio_path),
                    'transcript': str(transcript_path),
                    'summary': str(summary_path),
                    'mindmap': str(png_path)
                }
                
                if png_exists:
                    logger.info("-" * 50)
                    logger.info("Mindmap result already exists (renamed with new timestamp):")
                    logger.info(f"思维导图图片已存在：{png_path}")
                    result['status'] = 'skipped_all'
                    result['final_path'] = str(png_path)
                    
                    await self.emit_progress("download", "completed", 100, "文件已存在")
                    await self.emit_progress("transcribe", "completed", 100, "跳过转写")
                    await self.emit_progress("summarize", "completed", 100, "跳过总结")
                    await self.emit_progress("mindmap", "completed", 100, "跳过生成")
                    
                    return result

                logger.info("-" * 50)
                transcript_content = ""
                
                if transcript_exists:
                    await self.emit_progress("transcribe", "processing", 50, "发现已有转写结果...")
                    logger.info(f"Step 2: Transcript already exists at {transcript_path}. Skipping transcription...")
                    try:
                        raw_content = transcript_path.read_text(encoding='utf-8')
                        lines = raw_content.splitlines()
                        if lines and lines[0].startswith("# Transcript:"):
                            transcript_content = "\n".join(lines[2:])
                        else:
                            transcript_content = raw_content
                        logger.info(f"Loaded transcript length: {len(transcript_content)} chars")
                    except Exception as e:
                        logger.error(f"Error reading existing transcript: {e}. Will re-transcribe.")
                    
                    await self.emit_progress("transcribe", "completed", 100, "加载已有转写结果")
                
                if not transcript_content:
                    await self.emit_progress("transcribe", "processing", 0, "开始转写音频...")
                    logger.info("Step 2: Transcribing audio...")
                    
                    transcript_content = await self.transcriber.transcribe(audio_path_str)
                    logger.info(f"Extracted transcript length: {len(transcript_content)} chars")
                    
                    await self.emit_progress("transcribe", "processing", 80, "保存转写结果...")
                    
                    with open(transcript_path, 'w', encoding='utf-8') as f:
                        f.write(f"# Transcript: {download_result.get('title', 'Video')}\n\n") 
                        f.write(transcript_content)
                    logger.info(f"Transcript saved to: {transcript_path}")
                    
                    await self.emit_progress("transcribe", "completed", 100, "转写完成")
                
                logger.info("-" * 50)
                logger.info("Step 3: Generating mindmap...")
                
                summary_content = ""
                target_md_path = summary_path
                
                if summary_exists:
                    await self.emit_progress("summarize", "processing", 50, "发现已有总结结果...")
                    logger.info(f"Step 3.2: Summary already exists at {summary_path}. Skipping summarization...")
                    target_md_path = summary_path
                    summary_content = "loaded_from_file"
                    await self.emit_progress("summarize", "completed", 100, "加载已有总结结果")
                
                if not summary_content:
                    await self.emit_progress("summarize", "processing", 0, "开始 AI 总结分析...")
                    logger.info("-" * 30)
                    logger.info("Step 3.2: Summarizing with LLM...")
                    
                    if self.summarizer.client:
                        try:
                            summary_content = await self.summarizer.summarize(transcript_content)
                            
                            await self.emit_progress("summarize", "processing", 80, "保存总结结果...")
                            
                            with open(summary_path, 'w', encoding='utf-8') as f:
                                f.write(summary_content)
                            logger.info(f"Summary mindmap saved to: {summary_path}")
                            target_md_path = summary_path
                            
                            await self.emit_progress("summarize", "completed", 100, "总结完成")
                            
                        except Exception as e:
                            logger.error(f"Summarization failed: {e}. Falling back to raw transcript.")
                            target_md_path = transcript_path
                            await self.emit_progress("summarize", "error", 0, f"总结失败: {str(e)}")
                    else:
                        logger.warning("LLM client not available. Skipping summarization.")
                        target_md_path = transcript_path
                        await self.emit_progress("summarize", "skipped", 0, "LLM 服务不可用")

                await self.emit_progress("mindmap", "processing", 0, "开始生成思维导图...")
                await self.mindmap_gen.generate_from_file(str(target_md_path), str(png_path))
                
                await self.emit_progress("mindmap", "completed", 100, "思维导图生成完成")
                
                logger.info("Mindmap result:")
                logger.info(f"思维导图图片已生成：{png_path}")
                
                result['status'] = 'success'
                result['final_path'] = str(png_path)
                return result
                
            except Exception as e:
                logger.error(f"Pipeline failed: {e}")
                logger.error(traceback.format_exc())
                result['status'] = 'error'
                result['error'] = str(e)
                
                await self.emit_progress("error", "error", 0, f"处理失败: {str(e)}")
                
                return result
        finally:
            PerformanceMonitor.stop_monitoring()
            report = PerformanceMonitor.generate_report()
            logger.info("\n" + report)
            await BrowserManager.close()
