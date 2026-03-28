import OpenAI from 'openai';
import { logger } from '../utils/logger';
import { config, llmConfig } from '../config';
import { timeMonitor } from '../utils/monitor';

export class Summarizer {
  private client: OpenAI | null = null;
  private provider: string;
  private model: string;
  private maxChars: number;
  private timeout: number;
  private maxRetries: number;
  private retryDelay: number;

  constructor() {
    this.provider = llmConfig.provider;
    this.model = llmConfig.model;
    this.maxChars = llmConfig.maxChars;
    this.timeout = llmConfig.timeout;
    this.maxRetries = llmConfig.maxRetries;
    this.retryDelay = llmConfig.retryDelay;

    if (!llmConfig.apiKey) {
      logger.warn(`API Key not found for provider ${this.provider}. Summarization will be skipped.`);
    } else {
      logger.info(`Initializing LLM client: Provider=${this.provider}, Model=${this.model}, BaseURL=${llmConfig.baseUrl}`);
      logger.info(`LLM config: max_chars=${this.maxChars}, timeout=${this.timeout}s, max_retries=${this.maxRetries}`);
      this.client = new OpenAI({
        apiKey: llmConfig.apiKey,
        baseURL: llmConfig.baseUrl,
        timeout: this.timeout * 1000,
      });
    }
  }

  @timeMonitor('Summarize Text')
  public async summarize(text: string): Promise<string> {
    if (!this.client) {
      throw new Error('LLM Client not configured');
    }

    logger.info(`Sending text to ${this.provider} (${this.model}) for summarization...`);
    logger.info(`Input text length: ${text.length} chars`);

    const systemPrompt = `
你是一个专业的思维导图助手。你的任务是将用户提供的视频逐字稿总结为结构清晰的思维导图。

要求：
1. 核心目标：提炼视频的核心观点、逻辑结构和关键细节。
2. 输出格式：必须是标准的 Markdown 格式（# 一级标题，## 二级标题，- 列表项）。
3. 语言风格：简洁、精炼，去除口语化表达。
4. 结构深度：至少包含 3 层结构（主题 -> 分支 -> 细节）。
5. 不要包含任何开场白或结束语，直接输出 Markdown 内容。
`;

    let finalText = text;
    if (finalText.length > this.maxChars) {
      logger.warn(`Text too long (${finalText.length}), truncating to ${this.maxChars} characters.`);
      finalText = finalText.substring(0, this.maxChars) + '...';
    }

    const userPrompt = `以下是视频的逐字稿，请为其生成思维导图：\n\n${finalText}`;

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        logger.info(`Attempt ${attempt}/${this.maxRetries}...`);

        const response = await this.client.chat.completions.create({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.3,
          stream: false,
        });

        const summary = response.choices[0].message?.content || '';
        logger.info(`Summarization completed successfully. Output length: ${summary.length} chars`);
        return summary;
      } catch (error: any) {
        lastError = error;
        logger.error(`Attempt ${attempt} failed: ${error}`);

        if (attempt < this.maxRetries) {
          const waitTime = this.retryDelay * attempt;
          logger.info(`Retrying in ${waitTime}s...`);
          await this.sleep(waitTime * 1000);
        }
      }
    }

    throw new Error(`Summarization failed after ${this.maxRetries} attempts: ${lastError?.message}`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  public static getSupportedProviders(): string[] {
    return ['deepseek', 'ollama', 'openai', 'anthropic'];
  }
}
