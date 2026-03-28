import asyncio
import os
from playwright.async_api import async_playwright, Browser, BrowserContext
from pathlib import Path
from ..utils.logger import logger
from ..utils.monitor import time_monitor
from ..config import performance_config

class BrowserManager:
    _instance = None
    _browser: Browser = None
    _context: BrowserContext = None
    _playwright = None
    _lock = asyncio.Lock()
    
    @classmethod
    async def get_browser(cls) -> Browser:
        async with cls._lock:
            if cls._browser is None or not cls._browser.is_connected():
                logger.info("Launching new browser instance...")
                try:
                    if cls._playwright is None:
                        cls._playwright = await async_playwright().start()
                    
                    cls._browser = await cls._playwright.chromium.launch(
                        args=['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage']
                    )
                    logger.info("Browser instance launched successfully")
                except Exception as e:
                    logger.warning(f"Default Chromium launch failed: {e}")
                    try:
                        if cls._playwright is None:
                            cls._playwright = await async_playwright().start()
                        cls._browser = await cls._playwright.chromium.launch(channel="msedge")
                    except Exception as e2:
                        logger.warning(f"Edge launch failed: {e2}")
                        try:
                            if cls._playwright is None:
                                cls._playwright = await async_playwright().start()
                            cls._browser = await cls._playwright.chromium.launch(channel="chrome")
                        except Exception as e3:
                            logger.error(f"All browser launch attempts failed.")
                            raise e3
            return cls._browser
    
    @classmethod
    async def get_context(cls) -> BrowserContext:
        browser = await cls.get_browser()
        if cls._context is None:
            cls._context = await browser.new_context(
                device_scale_factor=3.0,
                viewport={'width': 1920, 'height': 1080}
            )
        return cls._context
    
    @classmethod
    async def close(cls):
        async with cls._lock:
            if cls._context:
                try:
                    await cls._context.close()
                except Exception as e:
                    logger.warning(f"Error closing context: {e}")
                finally:
                    cls._context = None
            if cls._browser:
                try:
                    await cls._browser.close()
                except Exception as e:
                    logger.warning(f"Error closing browser: {e}")
                finally:
                    cls._browser = None
                    logger.info("Browser instance closed")
            if cls._playwright:
                try:
                    await cls._playwright.stop()
                except Exception as e:
                    logger.warning(f"Error stopping playwright: {e}")
                finally:
                    cls._playwright = None

class MindmapGenerator:
    def __init__(self):
        self.static_dir = Path(__file__).parent.parent.parent / "static" / "js"
        self.reuse_browser = performance_config.reuse_browser
        self.browser_timeout = performance_config.browser_timeout
        
    async def _generate_html(self, text: str, output_path: str):
        escaped_text = text.replace("`", "\\`").replace("${", "\\${")
        
        d3_js = (self.static_dir / "d3.min.js").read_text(encoding="utf-8")
        markmap_lib_js = (self.static_dir / "markmap-lib-0.14.0-browser.js").read_text(encoding="utf-8")
        markmap_view_js = (self.static_dir / "markmap-view-0.14.0.js").read_text(encoding="utf-8")

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            svg {{ width: 100%; height: 100vh; }}
            * {{ margin: 0; padding: 0; }}
        </style>
        <script>
            {d3_js}
        </script>
        <script>
            {markmap_lib_js}
        </script>
        <script>
            {markmap_view_js}
        </script>
        </head>
        <body>
        <svg id="mindmap"></svg>
        <script>
            (function() {{
                const markdown = `{escaped_text}`;
                const transformer = new markmap.Transformer();
                const {{ root }} = transformer.transform(markdown);
                markmap.Markmap.create('#mindmap', {{
                    spacingVertical: 20,
                    paddingX: 20,
                    autoFit: true,
                    duration: 0
                }}, root);
            }})();
        </script>
        </body>
        </html>
        """
        
        html_path = output_path.replace(".png", ".html")
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(html_content)
        return html_path

    async def _render_png_reuse_browser(self, text: str, output_path: str):
        logger.info(f"Generating mindmap (reusing browser) at: {output_path}")
        
        html_path = await self._generate_html(text, output_path)
        
        try:
            context = await BrowserManager.get_context()
            page = await context.new_page()
            
            try:
                file_url = Path(html_path).as_uri()
                await page.goto(file_url, timeout=self.browser_timeout)
                
                await page.wait_for_selector("svg", timeout=self.browser_timeout)
                
                svg_element = await page.query_selector("svg")
                if svg_element:
                    await svg_element.screenshot(path=output_path)
                    logger.info(f"Mindmap saved to: {output_path}")
                else:
                    raise Exception("SVG element not found in rendered page")
            finally:
                try:
                    await page.close()
                except Exception as e:
                    logger.warning(f"Error closing page: {e}")
                
        except Exception as e:
            logger.error(f"Mindmap generation failed: {e}")
            raise e
        finally:
            if os.path.exists(html_path):
                try:
                    os.remove(html_path)
                except Exception as e:
                    logger.warning(f"Error removing temporary HTML file: {e}")

    async def _render_png_new_browser(self, text: str, output_path: str):
        logger.info(f"Generating mindmap (new browser) at: {output_path}")
        
        html_path = await self._generate_html(text, output_path)
        
        playwright_instance = None
        browser = None
        context = None
        page = None
        
        try:
            playwright_instance = await async_playwright().start()
            try:
                logger.info("Launching Playwright Chromium...")
                browser = await playwright_instance.chromium.launch(
                    args=['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage']
                )
            except Exception as e:
                logger.warning(f"Default Chromium launch failed: {e}")
                try:
                    browser = await playwright_instance.chromium.launch(channel="msedge")
                except Exception as e2:
                    logger.warning(f"Edge launch failed: {e2}")
                    try:
                        browser = await playwright_instance.chromium.launch(channel="chrome")
                    except Exception as e3:
                        logger.error(f"All browser launch attempts failed.")
                        raise e3

            context = await browser.new_context(
                device_scale_factor=3.0,
                viewport={'width': 1920, 'height': 1080}
            )
            page = await context.new_page()
            
            file_url = Path(html_path).as_uri()
            await page.goto(file_url)
            
            try:
                await page.wait_for_selector("svg", timeout=self.browser_timeout)
            except Exception as e:
                logger.error(f"SVG rendering timeout: {e}")
                raise e

            svg_element = await page.query_selector("svg")
            if svg_element:
                await svg_element.screenshot(path=output_path)
                logger.info(f"Mindmap saved to: {output_path}")
            else:
                raise Exception("SVG element not found in rendered page")
                
        except Exception as e:
            logger.error(f"Mindmap generation failed: {e}")
            raise e
        finally:
            try:
                if page:
                    await page.close()
            except Exception as e:
                logger.warning(f"Error closing page: {e}")
            try:
                if context:
                    await context.close()
            except Exception as e:
                logger.warning(f"Error closing context: {e}")
            try:
                if browser:
                    await browser.close()
            except Exception as e:
                logger.warning(f"Error closing browser: {e}")
            try:
                if playwright_instance:
                    await playwright_instance.stop()
            except Exception as e:
                logger.warning(f"Error stopping playwright: {e}")
            
            if os.path.exists(html_path):
                try:
                    os.remove(html_path)
                except Exception as e:
                    logger.warning(f"Error removing temporary HTML file: {e}")

    async def _render_png(self, text: str, output_path: str):
        if self.reuse_browser:
            await self._render_png_reuse_browser(text, output_path)
        else:
            await self._render_png_new_browser(text, output_path)

    async def generate(self, text: str, output_path: str):
        md_path = output_path.rsplit('.', 1)[0] + '.md'
        try:
            with open(md_path, 'w', encoding='utf-8') as f:
                f.write(text)
            logger.info(f"Markdown source saved to: {md_path}")
        except Exception as e:
            logger.error(f"Failed to save Markdown file: {e}")
        
        await self._render_png(text, output_path)

    @time_monitor(name="Generate Mindmap")
    async def generate_from_file(self, md_path: str, output_path: str = None):
        md_path_obj = Path(md_path)
        if not md_path_obj.exists():
            raise FileNotFoundError(f"Markdown file not found: {md_path}")
            
        text = md_path_obj.read_text(encoding='utf-8')
        
        if output_path is None:
            output_path = str(md_path_obj.with_suffix('.png'))
            
        await self._render_png(text, output_path)