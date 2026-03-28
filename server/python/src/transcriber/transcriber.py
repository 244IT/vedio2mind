import asyncio
import re
import os
import threading
from pathlib import Path
from faster_whisper import WhisperModel
from ..utils.logger import logger
from ..utils.monitor import time_monitor
from ..config import whisper_config

class WhisperModelSingleton:
    _instance = None
    _lock = threading.Lock()
    _model = None
    _converter = None
    
    @classmethod
    def get_model(cls):
        if cls._model is None:
            with cls._lock:
                if cls._model is None:
                    config = whisper_config
                    logger.info(f"Initializing Whisper model: {config.model}")
                    logger.info(f"Device: {config.device}, Compute type: {config.compute_type}")
                    logger.info(f"CPU threads: {config.cpu_threads}, Beam size: {config.beam_size}")
                    
                    cls._model = WhisperModel(
                        config.model, 
                        device=config.device, 
                        compute_type=config.compute_type,
                        cpu_threads=config.cpu_threads
                    )
                    
                    logger.info(f"Whisper model loaded successfully on {config.device.upper()}")
        return cls._model
    
    @classmethod
    def get_converter(cls):
        if cls._converter is None:
            with cls._lock:
                if cls._converter is None:
                    try:
                        import opencc
                        cls._converter = opencc.OpenCC('t2s')
                    except ImportError:
                        logger.warning("opencc not installed. Skipping traditional-to-simplified conversion.")
                        cls._converter = False
        return cls._converter if cls._converter else None
    
    @classmethod
    def preload(cls):
        cls.get_model()
        cls.get_converter()
        logger.info("Whisper model preloaded successfully")

class Transcriber:
    def __init__(self):
        self.config = whisper_config

    def _process_segment(self, segment_text: str) -> str:
        text = segment_text.strip()
        
        converter = WhisperModelSingleton.get_converter()
        if converter:
            text = converter.convert(text)
            
        text = re.sub(r'[^\w\s\u4e00-\u9fa5]', '', text)
        
        return text.strip()

    def _transcribe_process(self, audio_path: str) -> str:
        try:
            model = WhisperModelSingleton.get_model()
            
            transcribe_kwargs = {
                "beam_size": self.config.beam_size,
            }
            
            if self.config.use_vad:
                transcribe_kwargs["vad_filter"] = True
                transcribe_kwargs["vad_parameters"] = dict(min_silence_duration_ms=500)
            
            segments, info = model.transcribe(audio_path, **transcribe_kwargs)
            
            logger.info(f"Detected language: {info.language} (probability: {info.language_probability:.2f})")
            
            md_lines = []
            for segment in segments:
                processed_text = self._process_segment(segment.text)
                if processed_text:
                    start_time = int(segment.start)
                    minutes = start_time // 60
                    seconds = start_time % 60
                    timestamp = f"{minutes:02d}:{seconds:02d}"
                    
                    md_lines.append(f"- [{timestamp}] {processed_text}")
            
            return "\n".join(md_lines)
            
        except Exception as e:
            logger.error(f"Transcription failed: {e}")
            raise e

    @time_monitor(name="Transcribe Audio")
    async def transcribe(self, audio_path: str) -> str:
        logger.info(f"Starting transcription for: {audio_path}")
        return await asyncio.to_thread(self._transcribe_process, audio_path)
