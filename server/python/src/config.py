import os
from typing import Optional
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()

@dataclass
class LLMConfig:
    provider: str
    api_key: Optional[str]
    base_url: Optional[str]
    model: str

    @classmethod
    def from_env(cls):
        provider = os.getenv("LLM_PROVIDER", "deepseek").lower()
        api_key = os.getenv("LLM_API_KEY")
        base_url = os.getenv("LLM_BASE_URL")
        model = os.getenv("LLM_MODEL")

        if provider == "deepseek":
            if not api_key:
                api_key = os.getenv("DEEPSEEK_API_KEY")
            if not base_url:
                base_url = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
            if not model:
                model = "deepseek-chat"
        elif provider == "ollama":
            if not api_key:
                api_key = "ollama"
            if not base_url:
                base_url = "http://localhost:11434/v1"
            if not model:
                model = "llama3"

        return cls(
            provider=provider,
            api_key=api_key,
            base_url=base_url,
            model=model
        )

@dataclass
class WhisperConfig:
    model: str
    device: str
    compute_type: str
    cpu_threads: int
    beam_size: int
    use_vad: bool

    @classmethod
    def from_env(cls):
        device = os.getenv("WHISPER_DEVICE", "auto").lower()

        if device == "auto":
            try:
                import torch
                device = "cuda" if torch.cuda.is_available() else "cpu"
            except ImportError:
                device = "cpu"

        model = os.getenv("WHISPER_MODEL", "base")

        if device == "cuda":
            compute_type = os.getenv("WHISPER_COMPUTE_TYPE", "float16")
        else:
            compute_type = os.getenv("WHISPER_COMPUTE_TYPE", "int8")

        cpu_count = os.cpu_count() or 4
        cpu_threads = int(os.getenv("WHISPER_CPU_THREADS") or max(4, cpu_count // 2))

        return cls(
            model=model,
            device=device,
            compute_type=compute_type,
            cpu_threads=cpu_threads,
            beam_size=int(os.getenv("WHISPER_BEAM_SIZE", 1)),
            use_vad=os.getenv("WHISPER_USE_VAD", "true").lower() == "true"
        )

@dataclass
class DownloadConfig:
    audio_quality: str
    concurrent_downloads: int
    format: str
    proxy: Optional[str]
    backup_proxy: Optional[str]
    cookies_file: Optional[str]
    backup_cookies_file: Optional[str]
    cookies_from_browser: Optional[str]
    bilibili_sessdata: Optional[str]

    @classmethod
    def from_env(cls):
        proxy = (os.getenv("YTDLP_PROXY") or "").strip()
        backup_proxy = (os.getenv("YTDLP_BACKUP_PROXY") or "").strip()
        cookies_file = (os.getenv("YTDLP_COOKIES_FILE") or "").strip()
        backup_cookies_file = (os.getenv("YTDLP_BACKUP_COOKIES_FILE") or "").strip()
        cookies_from_browser = (os.getenv("YTDLP_COOKIES_FROM_BROWSER") or "").strip()
        bilibili_sessdata = (os.getenv("BILIBILI_SESSDATA") or "").strip()
        return cls(
            audio_quality=os.getenv("AUDIO_QUALITY", "128"),
            concurrent_downloads=int(os.getenv("CONCURRENT_DOWNLOADS", 4)),
            format=os.getenv("AUDIO_FORMAT", "mp3"),
            proxy=proxy or None,
            backup_proxy=backup_proxy or None,
            cookies_file=cookies_file or None,
            backup_cookies_file=backup_cookies_file or None,
            cookies_from_browser=cookies_from_browser or None,
            bilibili_sessdata=bilibili_sessdata or None
        )

@dataclass
class PerformanceConfig:
    reuse_browser: bool
    browser_timeout: int

    @classmethod
    def from_env(cls):
        return cls(
            reuse_browser=os.getenv("REUSE_BROWSER", "true").lower() == "true",
            browser_timeout=int(os.getenv("BROWSER_TIMEOUT", 10000))
        )

@dataclass
class VideoConfig:
    url: str
    urls: list[str]
    auto_start: bool

    @classmethod
    def from_env(cls):
        url = os.getenv("VIDEO_URL", "")
        urls_str = os.getenv("VIDEO_URLS", "")

        urls = []
        if urls_str.strip():
            urls = [u.strip() for u in urls_str.split(",") if u.strip()]

        if url.strip() and url.strip() not in urls:
            urls.insert(0, url.strip())

        return cls(
            url=url,
            urls=urls,
            auto_start=os.getenv("VIDEO_AUTO_START", "false").lower() == "true"
        )

    def has_url(self) -> bool:
        return bool(self.url.strip())

    def has_urls(self) -> bool:
        return len(self.urls) > 0

    def get_all_urls(self) -> list[str]:
        return self.urls

default_config = LLMConfig.from_env()
whisper_config = WhisperConfig.from_env()
download_config = DownloadConfig.from_env()
performance_config = PerformanceConfig.from_env()
video_config = VideoConfig.from_env()
