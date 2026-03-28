import yt_dlp
import datetime
import re
import os
import shutil
import asyncio
from pathlib import Path
from ..utils.logger import logger
from ..utils.constants import OUTPUT_DIR
from ..utils.monitor import time_monitor
from ..config import download_config

class AudioDownloader:
    def __init__(self):
        self.config = download_config

        try:
            import imageio_ffmpeg
            self.ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
            os.environ["IMAGEIO_FFMPEG_EXE"] = self.ffmpeg_path
            ffmpeg_dir = os.path.dirname(self.ffmpeg_path)
            os.environ["PATH"] += os.pathsep + ffmpeg_dir
            logger.info(f"Using ffmpeg from: {self.ffmpeg_path}")
        except ImportError:
            self.ffmpeg_path = None
            logger.warning("imageio-ffmpeg not found. Ensure ffmpeg is in system PATH.")

    def _sanitize_filename(self, title):
        safe_name = re.sub(r'[\\/*?:"<>|]', "", title or "")
        safe_name = re.sub(r"\s+", " ", safe_name).strip(" .")
        if not safe_name:
            safe_name = "video"
        return safe_name

    def _build_output_subdir(self, title: str, video_id: str | None) -> str:
        safe_title = self._sanitize_filename(title)
        if len(safe_title) > 50:
            safe_title = safe_title[:50].strip(" .")
        safe_video_id = self._sanitize_filename(video_id or "")
        if safe_video_id:
            return f"{safe_title}_{safe_video_id}"
        return safe_title

    def _find_existing_download(self, safe_title: str) -> dict | None:
        if not OUTPUT_DIR.exists():
            return None

        target_dir = OUTPUT_DIR / safe_title

        if not target_dir.exists():
            return None

        audio_candidates = list(target_dir.glob("01_audio*"))

        if not audio_candidates:
            return None

        audio_candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
        audio_path = audio_candidates[0]

        logger.info(f"Found existing download: {audio_path}")
        return {
            "audio_path": str(audio_path),
            "title": safe_title,
            "output_dir": str(target_dir)
        }

    def _is_bilibili_url(self, url: str) -> bool:
        lowered = (url or "").lower()
        return "bilibili.com" in lowered or "b23.tv" in lowered

    def _is_412_error(self, error: Exception) -> bool:
        message = str(error)
        return "412" in message or "Precondition Failed" in message

    def _build_common_opts(self, url: str, use_backup: bool = False) -> dict:
        is_bilibili = self._is_bilibili_url(url)
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        }
        if is_bilibili:
            headers["Referer"] = "https://www.bilibili.com/"
            headers["Origin"] = "https://www.bilibili.com"

        common_opts = {
            "quiet": True,
            "no_warnings": True,
            "nocheckcertificate": True,
            "noplaylist": True,
            "windowsfilenames": True,
            "retries": 3,
            "fragment_retries": 3,
            "extractor_retries": 3,
            "http_headers": headers,
        }

        selected_proxy = self.config.backup_proxy if use_backup else self.config.proxy
        selected_cookiefile = self.config.backup_cookies_file if use_backup else self.config.cookies_file

        if selected_proxy:
            common_opts["proxy"] = selected_proxy
        if selected_cookiefile and Path(selected_cookiefile).exists():
            common_opts["cookiefile"] = selected_cookiefile
        if self.config.cookies_from_browser:
            browser_parts = [p.strip() for p in self.config.cookies_from_browser.split(":") if p.strip()]
            if browser_parts:
                common_opts["cookiesfrombrowser"] = tuple(browser_parts)

        if is_bilibili and self.config.bilibili_sessdata:
            common_opts["http_headers"]["Cookie"] = f"SESSDATA={self.config.bilibili_sessdata}"

        return common_opts

    def _run_download_with_opts(self, url: str, common_opts: dict) -> dict:
        extract_opts = common_opts.copy()
        extract_opts.update({"skip_download": True})

        with yt_dlp.YoutubeDL(extract_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            title = info.get('title', 'video')
            video_id = info.get('id')

        safe_title = self._build_output_subdir(title, video_id)

        existing = self._find_existing_download(safe_title)
        if existing:
            logger.info(f"Video already downloaded: {existing['audio_path']}")
            return {
                "audio_path": existing["audio_path"],
                "title": title,
                "output_dir": existing["output_dir"]
            }

        logger.info("New video detected, starting download...")

        output_subdir_name = safe_title
        output_dir = OUTPUT_DIR / output_subdir_name
        output_dir.mkdir(parents=True, exist_ok=True)

        audio_format = self.config.format
        audio_quality = self.config.audio_quality
        concurrent_downloads = self.config.concurrent_downloads

        logger.info(f"Download config: format={audio_format}, quality={audio_quality}kbps, concurrent={concurrent_downloads}")

        ydl_opts = common_opts.copy()
        ydl_opts.update({
            "outtmpl": str(output_dir / "01_audio.%(ext)s"),
            "concurrent_fragment_downloads": concurrent_downloads,
        })

        if audio_format == "m4a":
            ydl_opts.update({
                'format': f'bestaudio[ext=m4a]/bestaudio/best',
            })
        else:
            ydl_opts.update({
                'format': 'bestaudio/best',
                'postprocessors': [{
                    'key': 'FFmpegExtractAudio',
                    'preferredcodec': audio_format,
                    'preferredquality': audio_quality,
                }],
            })

        if self.ffmpeg_path:
            ydl_opts["ffmpeg_location"] = self.ffmpeg_path

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            download_info = ydl.extract_info(url, download=True)

        audio_path = output_dir / f"01_audio.{audio_format}"
        if not audio_path.exists():
            audio_path = output_dir / "01_audio.mp3"

        if not audio_path.exists():
            audio_candidates = list(output_dir.glob("01_audio*"))
            if not audio_candidates:
                requested = []
                requested_downloads = download_info.get("requested_downloads", []) if isinstance(download_info, dict) else []
                for item in requested_downloads:
                    filepath = item.get("filepath") if isinstance(item, dict) else None
                    if filepath and Path(filepath).exists():
                        requested.append(Path(filepath))
                if requested:
                    audio_candidates = requested
            if audio_candidates:
                audio_candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
                audio_path = audio_candidates[0]
            else:
                existing_files = [p.name for p in output_dir.glob("*")]
                raise FileNotFoundError(
                    f"Audio file not found at expected path: {output_dir}. Existing files: {existing_files}"
                )

        logger.info(f"Audio downloaded successfully: {audio_path}")

        return {
            "audio_path": str(audio_path),
            "title": title,
            "output_dir": str(output_dir)
        }

    def _can_use_backup(self) -> bool:
        has_backup_proxy = bool(self.config.backup_proxy)
        has_backup_cookiefile = bool(self.config.backup_cookies_file and Path(self.config.backup_cookies_file).exists())
        return has_backup_proxy or has_backup_cookiefile

    def _download_process(self, url: str) -> dict:
        logger.info(f"Fetching video info for: {url}")
        primary_opts = self._build_common_opts(url, use_backup=False)
        try:
            return self._run_download_with_opts(url, primary_opts)
        except Exception as primary_error:
            if not self._is_bilibili_url(url) or not self._is_412_error(primary_error):
                logger.error(f"Download failed: {primary_error}")
                raise primary_error

            if not self._can_use_backup():
                logger.error(
                    "Bilibili returned HTTP 412 and no backup strategy is configured. Set YTDLP_BACKUP_COOKIES_FILE or YTDLP_BACKUP_PROXY."
                )
                raise primary_error

            backup_opts = self._build_common_opts(url, use_backup=True)
            if backup_opts == primary_opts:
                logger.error(
                    "Bilibili returned HTTP 412 but backup strategy is same as primary. Check YTDLP_BACKUP_COOKIES_FILE and YTDLP_BACKUP_PROXY."
                )
                raise primary_error

            logger.warning("Bilibili returned HTTP 412, retrying with backup strategy...")
            try:
                return self._run_download_with_opts(url, backup_opts)
            except Exception as backup_error:
                logger.error(f"Backup strategy failed: {backup_error}")
                raise backup_error

    @time_monitor(name="Download Audio")
    async def download(self, url: str) -> dict:
        logger.info(f"Starting download for: {url}")
        return await asyncio.to_thread(self._download_process, url)
