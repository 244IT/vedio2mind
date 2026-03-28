import os
import asyncio
from typing import Optional
from openai import AsyncOpenAI
from dotenv import load_dotenv
from ..utils.logger import logger
from ..config import LLMConfig
from ..utils.monitor import time_monitor

load_dotenv()

class Summarizer:
    def __init__(self, config: Optional[LLMConfig] = None):
        self.config = config or LLMConfig.from_env()
        
        self.provider = self.config.provider
        self.model = self.config.model
        
        self.max_chars = int(os.getenv("LLM_MAX_CHARS", 50000))
        self.timeout = int(os.getenv("LLM_TIMEOUT", 60))
        self.max_retries = int(os.getenv("LLM_MAX_RETRIES", 3))
        self.retry_delay = int(os.getenv("LLM_RETRY_DELAY", 2))
        
        if not self.config.api_key:
            logger.warning(f"API Key not found for provider {self.provider}. Summarization will be skipped.")
            self.client = None
        else:
            logger.info(f"Initializing LLM client: Provider={self.provider}, Model={self.model}, BaseURL={self.config.base_url}")
            logger.info(f"LLM config: max_chars={self.max_chars}, timeout={self.timeout}s, max_retries={self.max_retries}")
            self.client = AsyncOpenAI(
                api_key=self.config.api_key, 
                base_url=self.config.base_url,
                timeout=self.timeout
            )

    @time_monitor(name="Summarize Text")
    async def summarize(self, text: str) -> str:
        if not self.client:
            raise ValueError("LLM Client not configured")

        logger.info(f"Sending text to {self.provider} ({self.model}) for summarization...")
        logger.info(f"Input text length: {len(text)} chars")
        
        system_prompt = """
你是一个专业的思维导图助手。你的任务是将用户提供的视频逐字稿总结为结构清晰的思维导图。

要求：
1. 核心目标：提炼视频的核心观点、逻辑结构和关键细节。
2. 输出格式：必须是标准的 Markdown 格式（# 一级标题，## 二级标题，- 列表项）。
3. 语言风格：简洁、精炼，去除口语化表达。
4. 结构深度：至少包含 3 层结构（主题 -> 分支 -> 细节）。
5. 不要包含任何开场白或结束语，直接输出 Markdown 内容。
"""
        
        if len(text) > self.max_chars:
            logger.warning(f"Text too long ({len(text)}), truncating to {self.max_chars} characters.")
            text = text[:self.max_chars] + "..."

        user_prompt = f"以下是视频的逐字稿，请为其生成思维导图：\n\n{text}"

        last_error = None
        for attempt in range(self.max_retries):
            try:
                logger.info(f"Attempt {attempt + 1}/{self.max_retries}...")
                
                response = await asyncio.wait_for(
                    self.client.chat.completions.create(
                        model=self.model,
                        messages=[
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                        temperature=0.3,
                        stream=False
                    ),
                    timeout=self.timeout
                )
                
                summary = response.choices[0].message.content
                logger.info(f"Summarization completed successfully. Output length: {len(summary)} chars")
                return summary
                
            except asyncio.TimeoutError:
                last_error = TimeoutError(f"Request timeout after {self.timeout}s")
                logger.warning(f"Attempt {attempt + 1} timed out after {self.timeout}s")
                if attempt < self.max_retries - 1:
                    wait_time = self.retry_delay * (attempt + 1)
                    logger.info(f"Retrying in {wait_time}s...")
                    await asyncio.sleep(wait_time)
                    
            except Exception as e:
                last_error = e
                logger.error(f"Attempt {attempt + 1} failed: {e}")
                if attempt < self.max_retries - 1:
                    wait_time = self.retry_delay * (attempt + 1)
                    logger.info(f"Retrying in {wait_time}s...")
                    await asyncio.sleep(wait_time)
        
        raise Exception(f"Summarization failed after {self.max_retries} attempts: {last_error}")

    @staticmethod
    def get_supported_providers() -> list[str]:
        return ["deepseek", "ollama", "openai", "anthropic"]
