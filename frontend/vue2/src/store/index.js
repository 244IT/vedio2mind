import Vue from "vue"
import Vuex from "vuex"
import {
  processVideo,
  getFileUrl,
  processVideoStream,
  processBatchStream,
} from "@/api/video"

Vue.use(Vuex)

const PROGRESS_STEPS = [
  {key: "download", label: "下载视频音频", icon: "el-icon-download"},
  {key: "transcribe", label: "转写音频", icon: "el-icon-microphone"},
  {key: "summarize", label: "AI 总结分析", icon: "el-icon-cpu"},
  {key: "mindmap", label: "生成思维导图", icon: "el-icon-connection"},
]

export default new Vuex.Store({
  state: {
    mediaFile: null,
    isAnalyzing: false,
    showResults: false,
    analysisResult: null,
    analysisError: null,
    processingProgress: "",
    progressSteps: PROGRESS_STEPS.map((step) => ({
      ...step,
      status: "pending",
      progress: 0,
      message: "",
    })),
    currentStepIndex: -1,
    taskId: null,
    batchMode: false,
    batchTasks: {},
    batchProgress: {
      total: 0,
      completed: 0,
      failed: 0,
      status: "idle",
    },
    batchResults: [],
  },
  mutations: {
    setMediaFile(state, payload) {
      state.mediaFile = payload
    },
    setAnalyzing(state, payload) {
      state.isAnalyzing = payload
    },
    setShowResults(state, payload) {
      state.showResults = payload
    },
    setAnalysisResult(state, payload) {
      state.analysisResult = payload
    },
    setAnalysisError(state, payload) {
      state.analysisError = payload
    },
    setProcessingProgress(state, payload) {
      state.processingProgress = payload
    },
    setTaskId(state, payload) {
      state.taskId = payload
    },
    resetProgressSteps(state) {
      state.progressSteps = PROGRESS_STEPS.map((step) => ({
        ...step,
        status: "pending",
        progress: 0,
        message: "",
      }))
      state.currentStepIndex = -1
    },
    setStepStatus(state, {key, status}) {
      const step = state.progressSteps.find((s) => s.key === key)
      if (step) {
        step.status = status
      }
    },
    setStepProgress(state, {key, progress, message}) {
      const step = state.progressSteps.find((s) => s.key === key)
      if (step) {
        step.progress = Math.min(100, Math.max(0, progress))
        if (message) step.message = message
      }
    },
    setCurrentStepByKey(state, key) {
      const index = state.progressSteps.findIndex((s) => s.key === key)
      state.currentStepIndex = index
    },
    resetAnalysis(state) {
      state.mediaFile = null
      state.isAnalyzing = false
      state.showResults = false
      state.analysisResult = null
      state.analysisError = null
      state.processingProgress = ""
      state.progressSteps = PROGRESS_STEPS.map((step) => ({
        ...step,
        status: "pending",
        progress: 0,
        message: "",
      }))
      state.currentStepIndex = -1
      state.taskId = null
      state.batchMode = false
      state.batchTasks = {}
      state.batchProgress = {
        total: 0,
        completed: 0,
        failed: 0,
        status: "idle",
      }
      state.batchResults = []
    },
    setBatchMode(state, payload) {
      state.batchMode = payload
    },
    setBatchProgress(state, payload) {
      state.batchProgress = {...state.batchProgress, ...payload}
    },
    setBatchTask(state, {taskId, data}) {
      Vue.set(state.batchTasks, taskId, data)
    },
    updateBatchTask(state, {taskId, updates}) {
      if (state.batchTasks[taskId]) {
        state.batchTasks[taskId] = {...state.batchTasks[taskId], ...updates}
      }
    },
    addBatchResult(state, result) {
      state.batchResults.push(result)
    },
  },
  actions: {
    startAnalysis({commit}) {
      commit("setAnalyzing", true)
      commit("setShowResults", false)
      commit("setAnalysisError", null)
      commit("resetProgressSteps")
      commit("setStepStatus", {key: "download", status: "processing"})
      commit("setCurrentStepByKey", "download")
    },
    finishAnalysis({commit}) {
      commit("setAnalyzing", false)
      commit("setShowResults", true)
    },
    async analyzeVideo({commit, dispatch, state}, url) {
      commit("resetAnalysis")
      dispatch("startAnalysis")

      try {
        await processVideoStream(url, {
          onOpen: () => {
            console.log("Stream connection opened")
          },
          onConnected: (taskId) => {
            commit("setTaskId", taskId)
            console.log("Connected with task_id:", taskId)
          },
          onProgress: (data) => {
            console.log("Progress update:", data)

            if (data.step && data.step !== "completed") {
              commit("setCurrentStepByKey", data.step)
              commit("setStepStatus", {key: data.step, status: data.status})
              commit("setStepProgress", {
                key: data.step,
                progress: data.progress || 0,
                message: data.message || "",
              })

              if (data.status === "completed") {
                const prevSteps = state.progressSteps.filter(
                  (s, i) =>
                    i <
                    state.progressSteps.findIndex((s) => s.key === data.step),
                )
                prevSteps.forEach((s) => {
                  commit("setStepStatus", {key: s.key, status: "completed"})
                  commit("setStepProgress", {key: s.key, progress: 100})
                })
              }
            }
          },
          onComplete: (data) => {
            console.log("Processing completed:", data)

            state.progressSteps.forEach((step) => {
              commit("setStepStatus", {key: step.key, status: "completed"})
              commit("setStepProgress", {key: step.key, progress: 100})
            })

            const files = data.data?.files || {}
            const analysisResult = {
              status: data.status,
              message: data.message,
              files: {
                audio: files.audio ? getFileUrl(files.audio) : null,
                transcript: files.transcript
                  ? getFileUrl(files.transcript)
                  : null,
                summary: files.summary ? getFileUrl(files.summary) : null,
                mindmap: files.mindmap ? getFileUrl(files.mindmap) : null,
              },
              finalPath: data.data?.final_path
                ? getFileUrl(data.data.final_path)
                : null,
            }

            commit("setAnalysisResult", analysisResult)

            dispatch("finishAnalysis")
            commit("setProcessingProgress", "")
          },
          onError: (error) => {
            console.error("Stream error:", error)
            commit("setAnalysisError", error)
            commit("setAnalyzing", false)
            commit("setProcessingProgress", "")
          },
        })
      } catch (error) {
        commit("setAnalysisError", error.message)
        commit("setAnalyzing", false)
        commit("setProcessingProgress", "")
        throw error
      }
    },
    async analyzeBatch({commit, state}, {urls, concurrency = 3}) {
      commit("resetAnalysis")
      commit("setBatchMode", true)
      commit("setAnalyzing", true)
      commit("setBatchProgress", {
        total: urls.length,
        completed: 0,
        failed: 0,
        status: "processing",
      })

      try {
        await processBatchStream(
          urls,
          {
            onOpen: () => {
              console.log("Batch stream connection opened")
            },
            onBatchStarted: (data) => {
              console.log("Batch started:", data)
              commit("setBatchProgress", {
                total: data.total,
                status: "processing",
              })
            },
            onTaskCreated: (data) => {
              console.log("Task created:", data)
              commit("setBatchTask", {
                taskId: data.task_id,
                data: {
                  taskId: data.task_id,
                  url: data.url,
                  status: "pending",
                  progress: 0,
                  steps: PROGRESS_STEPS.map((step) => ({
                    ...step,
                    status: "pending",
                    progress: 0,
                    message: "",
                  })),
                },
              })
            },
            onTaskProgress: (data) => {
              console.log("Task progress:", data)
              const task = state.batchTasks[data.task_id]
              if (task && data.step) {
                const steps = task.steps.map((s) => {
                  if (s.key === data.step) {
                    return {
                      ...s,
                      status: data.status,
                      progress: data.progress || 0,
                      message: data.message || "",
                    }
                  }
                  return s
                })
                const overall =
                  steps.length > 0
                    ? Math.round(
                        steps.reduce((sum, s) => sum + (s.progress || 0), 0) /
                          steps.length,
                      )
                    : data.progress || 0
                commit("updateBatchTask", {
                  taskId: data.task_id,
                  updates: {
                    status: "processing",
                    progress: overall,
                    steps,
                  },
                })
              }
            },
            onTaskCompleted: (data) => {
              console.log("Task completed:", data)
              commit("updateBatchTask", {
                taskId: data.task_id,
                updates: {
                  status: "completed",
                  progress: 100,
                  result: data.result,
                },
              })
              commit("setBatchProgress", {
                completed: state.batchProgress.completed + 1,
              })

              const files = data.result?.files || {}
              commit("addBatchResult", {
                url: data.url,
                status: "success",
                files: {
                  audio: files.audio ? getFileUrl(files.audio) : null,
                  transcript: files.transcript
                    ? getFileUrl(files.transcript)
                    : null,
                  summary: files.summary ? getFileUrl(files.summary) : null,
                  mindmap: files.mindmap ? getFileUrl(files.mindmap) : null,
                },
                finalPath: data.result?.final_path
                  ? getFileUrl(data.result.final_path)
                  : null,
              })
            },
            onTaskFailed: (data) => {
              console.log("Task failed:", data)
              commit("updateBatchTask", {
                taskId: data.task_id,
                updates: {
                  status: "failed",
                  error: data.error,
                },
              })
              commit("setBatchProgress", {
                failed: state.batchProgress.failed + 1,
              })
              commit("addBatchResult", {
                url: data.url,
                status: "failed",
                error: data.error,
              })
            },
            onBatchCompleted: (data) => {
              console.log("Batch completed:", data)
              commit("setBatchProgress", {status: "completed"})
              commit("setAnalyzing", false)
              commit("setShowResults", true)
            },
            onError: (error) => {
              console.error("Batch stream error:", error)
              commit("setAnalysisError", error)
              commit("setAnalyzing", false)
              commit("setBatchProgress", {status: "failed"})
            },
          },
          concurrency,
        )
      } catch (error) {
        commit("setAnalysisError", error.message)
        commit("setAnalyzing", false)
        commit("setBatchProgress", {status: "failed"})
        throw error
      }
    },
    async analyzeVideoLegacy({commit, dispatch, state}, url) {
      commit("resetAnalysis")
      dispatch("startAnalysis")

      try {
        const result = await processVideo(url)

        if (result.status === "error") {
          throw new Error(result.error || "处理失败")
        }

        const files = result.data?.files || {}
        const analysisResult = {
          status: result.status,
          message: result.message,
          files: {
            audio: files.audio ? getFileUrl(files.audio) : null,
            transcript: files.transcript ? getFileUrl(files.transcript) : null,
            summary: files.summary ? getFileUrl(files.summary) : null,
            mindmap: files.mindmap ? getFileUrl(files.mindmap) : null,
          },
          finalPath: result.data?.final_path
            ? getFileUrl(result.data.final_path)
            : null,
        }

        commit("setAnalysisResult", analysisResult)

        state.progressSteps.forEach((_, index) => {
          commit("setStepStatus", {index, status: "completed"})
          commit("setStepProgress", {index, progress: 100})
        })

        dispatch("finishAnalysis")
        commit("setProcessingProgress", "")

        return analysisResult
      } catch (error) {
        const currentIdx = state.currentStepIndex
        if (currentIdx >= 0) {
          commit("setStepStatus", {index: currentIdx, status: "error"})
        }
        commit("setAnalysisError", error.message)
        commit("setAnalyzing", false)
        commit("setProcessingProgress", "")
        throw error
      }
    },
  },
  getters: {
    mindmapImageUrl: (state) => {
      return state.analysisResult?.files?.mindmap || null
    },
    summaryFileUrl: (state) => {
      return state.analysisResult?.files?.summary || null
    },
    transcriptFileUrl: (state) => {
      return state.analysisResult?.files?.transcript || null
    },
    audioFileUrl: (state) => {
      return state.analysisResult?.files?.audio || null
    },
    progressSteps: (state) => state.progressSteps,
    currentStepIndex: (state) => state.currentStepIndex,
    overallProgress: (state) => {
      const total = state.progressSteps.reduce(
        (sum, step) => sum + step.progress,
        0,
      )
      return Math.round(total / state.progressSteps.length)
    },
    batchMode: (state) => state.batchMode,
    batchTasks: (state) => state.batchTasks,
    batchProgress: (state) => state.batchProgress,
    batchResults: (state) => state.batchResults,
    batchOverallProgress: (state) => {
      if (state.batchProgress.total === 0) return 0
      const completed =
        state.batchProgress.completed + state.batchProgress.failed
      return Math.round((completed / state.batchProgress.total) * 100)
    },
    batchTaskList: (state) => {
      return Object.values(state.batchTasks)
    },
  },
})
