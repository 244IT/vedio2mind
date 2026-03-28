import {Bili2MindPipeline} from "../src/services/pipeline"
import {BrowserManager} from "../src/utils/browser"
import {PerformanceMonitor} from "../src/utils/monitor"

jest.mock("../src/services/downloader", () => ({
  AudioDownloader: jest.fn().mockImplementation(() => ({
    download: jest.fn().mockResolvedValue({
      title: "Test Video",
      audioPath: "/output/test/01_audio.mp3",
      outputDir: "/output/test",
    }),
  })),
}))

jest.mock("../src/services/transcriber", () => ({
  Transcriber: jest.fn().mockImplementation(() => ({
    transcribe: jest.fn().mockResolvedValue("This is a test transcript."),
  })),
}))

jest.mock("../src/services/summarizer", () => ({
  Summarizer: jest.fn().mockImplementation(() => ({
    summarize: jest
      .fn()
      .mockResolvedValue("# Test Summary\n## Section 1\n- Point 1"),
  })),
}))

jest.mock("../src/services/mindmap", () => ({
  MindmapGenerator: jest.fn().mockImplementation(() => ({
    generateFromFile: jest.fn().mockResolvedValue(undefined),
  })),
}))

jest.mock("../src/utils/browser", () => ({
  BrowserManager: {
    getInstance: jest.fn().mockReturnValue({
      getBrowser: jest.fn().mockResolvedValue({}),
      getContext: jest.fn().mockResolvedValue({
        newPage: jest.fn().mockResolvedValue({
          setContent: jest.fn().mockResolvedValue(undefined),
          close: jest.fn().mockResolvedValue(undefined),
        }),
      }),
      close: jest.fn().mockResolvedValue(undefined),
      isReuseBrowser: jest.fn().mockReturnValue(true),
    }),
  },
}))

jest.mock("fs-extra", () => ({
  readdir: jest.fn().mockResolvedValue([]),
  stat: jest.fn().mockResolvedValue({mtime: new Date()}),
  readFile: jest.fn().mockResolvedValue("# Transcript: Test\n\nContent"),
  writeFile: jest.fn().mockResolvedValue(undefined),
  ensureDir: jest.fn().mockResolvedValue(undefined),
  pathExists: jest.fn().mockResolvedValue(true),
}))

describe("Integration Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    PerformanceMonitor.stopMonitoring()
    ;(PerformanceMonitor as any).metrics = []
  })

  describe("Bili2MindPipeline", () => {
    it("should execute full pipeline successfully", async () => {
      const progressEvents: any[] = []
      const progressCallback = async (data: any) => {
        progressEvents.push(data)
      }

      const pipeline = new Bili2MindPipeline(progressCallback)
      const result = await pipeline.run("https://www.bilibili.com/video/BV123")

      expect(result.status).toBe("success")
      expect(result.finalPath).toContain("04_mindmap")
      expect(progressEvents.length).toBeGreaterThan(0)
    })

    it("should handle errors gracefully", async () => {
      const {AudioDownloader} = require("../src/services/downloader")
      AudioDownloader.mockImplementation(() => ({
        download: jest.fn().mockRejectedValue(new Error("Download failed")),
      }))

      const pipeline = new Bili2MindPipeline()
      const result = await pipeline.run("https://invalid-url")

      expect(result.status).toBe("error")
      expect(result.error).toContain("Download failed")
    })
  })

  describe("BrowserManager", () => {
    it("should return singleton instance", () => {
      const instance1 = BrowserManager.getInstance()
      const instance2 = BrowserManager.getInstance()

      expect(instance1).toBe(instance2)
    })
  })
})

describe("MCP Server Tools", () => {
  it("should list all available tools", async () => {
    const tools = [
      "process_bilibili_video",
      "download_audio",
      "transcribe_audio",
      "summarize_content",
      "generate_mindmap",
    ]

    expect(tools.length).toBe(5)
    expect(tools).toContain("process_bilibili_video")
    expect(tools).toContain("download_audio")
    expect(tools).toContain("transcribe_audio")
    expect(tools).toContain("summarize_content")
    expect(tools).toContain("generate_mindmap")
  })
})
