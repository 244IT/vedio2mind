import express from "express"
import cors from "cors"
import path from "path"
import fs from "fs"
import {config} from "./config"
import {logger} from "./utils/logger"
import {OUTPUT_DIR} from "./utils/constants"
import {apiRouter} from "./routes"
import {Bili2MindPipeline} from "./services/pipeline"

const app = express()

const corsOrigins =
  config.corsOrigins === "*" ? "*" : config.corsOrigins.split(",")

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  }),
)
app.use(express.json())

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, {recursive: true})
}
app.use("/files", express.static(OUTPUT_DIR))

app.use("/api", apiRouter)

app.get("/docs", (req, res) => {
  res.json({
    name: "Bili2Mind API",
    description: "后端姐姐为你服务的 API 接口 ✨",
    version: "1.0.0",
    endpoints: [
      {method: "POST", path: "/api/process-video", description: "处理B站视频"},
      {
        method: "POST",
        path: "/api/process-video-stream",
        description: "SSE流式处理视频",
      },
      {method: "POST", path: "/api/process-image", description: "处理图片"},
      {method: "GET", path: "/files/:path", description: "获取静态文件"},
    ],
  })
})

async function autoStartVideoProcessing() {
  if (config.video.autoStart && config.video.hasUrl()) {
    logger.info(`Auto-starting video processing for: ${config.video.url}`)
    try {
      const pipeline = new Bili2MindPipeline()
      const result = await pipeline.run(config.video.url)
      if (result.status === "success" || result.status === "skipped_all") {
        logger.info(`Auto-processing completed! Output: ${result.finalPath}`)
      } else {
        logger.error(`Auto-processing failed: ${result.error}`)
      }
    } catch (error) {
      logger.error(`Auto-processing error: ${error}`)
    }
  }
}

export const startServer = () => {
  const port = config.port
  app.listen(port, () => {
    logger.info(`正在启动后端服务... 监听 0.0.0.0:${port} 🎧`)
    console.log(`Server running on http://localhost:${port}`)

    if (config.video.autoStart && config.video.hasUrl()) {
      autoStartVideoProcessing()
    }
  })
}
