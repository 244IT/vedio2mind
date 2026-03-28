import fs from "fs-extra"
import OpenAI from "openai"
import * as OpenCC from "opencc-js/t2cn"
import {logger} from "../utils/logger"
import {config} from "../config"

export class Transcriber {
  private openai: OpenAI
  private converter: (text: string) => string

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.llm.apiKey,
      baseURL: config.llm.baseUrl,
    })
    this.converter = OpenCC.Converter({from: "hk", to: "cn"})
  }

  private processSegment(text: string): string {
    let processed = text.trim()

    processed = this.converter(processed)

    processed = processed.replace(/[^\w\s\u4e00-\u9fa5]/g, "")

    return processed.trim()
  }

  private async transcribeProcess(audioPath: string): Promise<string> {
    try {
      logger.info(`Starting transcription for: ${audioPath}`)

      const fileStream = fs.createReadStream(audioPath)

      const transcription = await this.openai.audio.transcriptions.create({
        file: fileStream,
        model: "whisper-1",
        response_format: "verbose_json",
        timestamp_granularities: ["segment"],
      })

      const segments = transcription.segments || []
      const mdLines: string[] = []

      for (const segment of segments) {
        const processedText = this.processSegment(segment.text)
        if (processedText) {
          const startTime = Math.floor(segment.start)
          const minutes = Math.floor(startTime / 60)
          const seconds = startTime % 60
          const timestamp = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`

          mdLines.push(`- [${timestamp}] ${processedText}`)
        }
      }

      return mdLines.join("\n")
    } catch (error) {
      logger.error(`Transcription failed: ${error}`)
      throw error
    }
  }

  public async transcribe(audioPath: string): Promise<string> {
    return this.transcribeProcess(audioPath)
  }
}
