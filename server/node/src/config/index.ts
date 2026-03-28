import dotenv from "dotenv"

dotenv.config()

export interface LLMConfigType {
  provider: string
  apiKey: string
  baseUrl: string
  model: string
  maxChars: number
  timeout: number
  maxRetries: number
  retryDelay: number
}

export interface DownloadConfigType {
  audioQuality: string
  concurrentDownloads: number
  format: string
}

export interface PerformanceConfigType {
  reuseBrowser: boolean
  browserTimeout: number
}

export interface VideoConfigType {
  url: string
  autoStart: boolean
}

class LLMConfig implements LLMConfigType {
  public provider: string
  public apiKey: string
  public baseUrl: string
  public model: string
  public maxChars: number
  public timeout: number
  public maxRetries: number
  public retryDelay: number

  constructor(
    provider: string,
    apiKey: string,
    baseUrl: string,
    model: string,
    maxChars: number,
    timeout: number,
    maxRetries: number,
    retryDelay: number,
  ) {
    this.provider = provider
    this.apiKey = apiKey
    this.baseUrl = baseUrl
    this.model = model
    this.maxChars = maxChars
    this.timeout = timeout
    this.maxRetries = maxRetries
    this.retryDelay = retryDelay
  }

  static fromEnv(): LLMConfig {
    const provider = (process.env.LLM_PROVIDER || "deepseek").toLowerCase()
    let apiKey = process.env.LLM_API_KEY || ""
    let baseUrl = process.env.LLM_BASE_URL || ""
    let model = process.env.LLM_MODEL || ""

    if (provider === "deepseek") {
      if (!apiKey) apiKey = process.env.DEEPSEEK_API_KEY || ""
      if (!baseUrl)
        baseUrl = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com"
      if (!model) model = "deepseek-chat"
    } else if (provider === "ollama") {
      if (!apiKey) apiKey = "ollama"
      if (!baseUrl) baseUrl = "http://localhost:11434/v1"
      if (!model) model = "llama3"
    } else if (provider === "openai") {
      if (!apiKey) apiKey = process.env.OPENAI_API_KEY || ""
      if (!baseUrl) baseUrl = "https://api.openai.com/v1"
      if (!model) model = "gpt-4o-mini"
    } else if (provider === "anthropic") {
      if (!apiKey) apiKey = process.env.ANTHROPIC_API_KEY || ""
      if (!baseUrl) baseUrl = "https://api.anthropic.com/v1"
      if (!model) model = "claude-3-haiku-20240307"
    }

    return new LLMConfig(
      provider,
      apiKey,
      baseUrl,
      model,
      parseInt(process.env.LLM_MAX_CHARS || "50000", 10),
      parseInt(process.env.LLM_TIMEOUT || "60", 10),
      parseInt(process.env.LLM_MAX_RETRIES || "3", 10),
      parseInt(process.env.LLM_RETRY_DELAY || "2", 10),
    )
  }

  static getSupportedProviders(): string[] {
    return ["deepseek", "ollama", "openai", "anthropic"]
  }
}

class DownloadConfig implements DownloadConfigType {
  public audioQuality: string
  public concurrentDownloads: number
  public format: string

  constructor(
    audioQuality: string,
    concurrentDownloads: number,
    format: string,
  ) {
    this.audioQuality = audioQuality
    this.concurrentDownloads = concurrentDownloads
    this.format = format
  }

  static fromEnv(): DownloadConfig {
    return new DownloadConfig(
      process.env.AUDIO_QUALITY || "128",
      parseInt(process.env.CONCURRENT_DOWNLOADS || "4", 10),
      process.env.AUDIO_FORMAT || "mp3",
    )
  }
}

class PerformanceConfig implements PerformanceConfigType {
  public reuseBrowser: boolean
  public browserTimeout: number

  constructor(reuseBrowser: boolean, browserTimeout: number) {
    this.reuseBrowser = reuseBrowser
    this.browserTimeout = browserTimeout
  }

  static fromEnv(): PerformanceConfig {
    return new PerformanceConfig(
      process.env.REUSE_BROWSER?.toLowerCase() !== "false",
      parseInt(process.env.BROWSER_TIMEOUT || "10000", 10),
    )
  }
}

class VideoConfig implements VideoConfigType {
  public url: string
  public autoStart: boolean

  constructor(url: string, autoStart: boolean) {
    this.url = url
    this.autoStart = autoStart
  }

  static fromEnv(): VideoConfig {
    return new VideoConfig(
      process.env.VIDEO_URL || "",
      process.env.VIDEO_AUTO_START?.toLowerCase() === "true",
    )
  }

  hasUrl(): boolean {
    return this.url.length > 0
  }
}

export const llmConfig = LLMConfig.fromEnv()
export const downloadConfig = DownloadConfig.fromEnv()
export const performanceConfig = PerformanceConfig.fromEnv()
export const videoConfig = VideoConfig.fromEnv()

export const config = {
  llm: llmConfig,
  download: downloadConfig,
  performance: performanceConfig,
  video: videoConfig,
  port: parseInt(process.env.PORT || "3000", 10),
  env: process.env.NODE_ENV || "development",
  corsOrigins: process.env.CORS_ORIGINS || "*",
}

export {LLMConfig, DownloadConfig, PerformanceConfig, VideoConfig}
