import request from "supertest"
import express from "express"
import {apiRouter} from "../src/routes"

const app = express()
app.use(express.json())
app.use("/api", apiRouter)

describe("API Endpoints", () => {
  describe("POST /api/process-video", () => {
    it("should return 400 when URL is missing", async () => {
      const response = await request(app).post("/api/process-video").send({})

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty("detail")
      expect(response.body.detail).toBe("URL is required")
    })

    it("should return 400 when URL is empty", async () => {
      const response = await request(app)
        .post("/api/process-video")
        .send({url: ""})

      expect(response.status).toBe(400)
      expect(response.body.detail).toBe("URL is required")
    })
  })

  describe("POST /api/process-video-stream", () => {
    it("should return 400 when URL is missing", async () => {
      const response = await request(app)
        .post("/api/process-video-stream")
        .send({})

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty("detail")
    })
  })

  describe("POST /api/process-image", () => {
    it("should return 400 when URL is missing", async () => {
      const response = await request(app).post("/api/process-image").send({})

      expect(response.status).toBe(400)
      expect(response.body.detail).toBe("URL is required")
    })

    it("should process image successfully", async () => {
      const response = await request(app)
        .post("/api/process-image")
        .send({url: "https://example.com/test.jpg"})

      expect(response.status).toBe(200)
      expect(response.body.status).toBe("success")
      expect(response.body).toHaveProperty("data")
    })
  })

  describe("GET /api/progress/:taskId", () => {
    it("should return 404 with message about SSE", async () => {
      const response = await request(app).get("/api/progress/test-task-id")

      expect(response.status).toBe(404)
      expect(response.body.detail).toContain("SSE stream")
    })
  })
})
