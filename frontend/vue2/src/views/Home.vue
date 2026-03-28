<template>
  <div class="app-shell">
    <div class="bg-effects">
      <div class="orb orb-cyan"></div>
      <div class="orb orb-purple"></div>
    </div>

    <header class="app-header">
      <div class="header-inner">
        <div class="brand clickable" @click="handleBrandClick">
          <div class="brand-icon">
            <i class="el-icon-data-analysis"></i>
          </div>
          <div class="brand-text">
            <h1>VedioToMind</h1>
            <p>AI-Powered Media Analysis Platform • Author CHH</p>
          </div>
        </div>
        <div class="header-actions">
          <div class="status-badge">
            <i class="el-icon-trend-charts"></i>
            <span>在线分析中</span>
            <span class="status-dot"></span>
          </div>
          <div class="usage-badge">
            <span class="usage-label">今日免费/已分析</span>
            <div class="usage-count">
              <span class="usage-free">{{ dailyUsage.free }}</span>
              <span class="usage-divider">/</span>
              <span class="usage-used">{{ dailyUsage.used }}</span>
              <span class="usage-unit">次</span>
            </div>
          </div>
          <el-button class="config-button" type="text" @click="openAIConfig">
            <i class="el-icon-setting"></i>
          </el-button>
        </div>
      </div>
    </header>

    <main class="app-main">
      <section class="section">
        <FileUploader
          @file-selected="handleFileSelect"
          @url-submit="handleUrlSubmit"
          @batch-submit="handleBatchSubmit"
        />
      </section>

      <section v-if="mediaListItems.length" class="section">
        <MediaList
          :items="mediaListItems"
          :selected-id="selectedMediaId"
          @select="selectMedia"
        />
      </section>

      <section v-if="analysisError && !isAnalyzing" class="error-section">
        <div class="error-card">
          <i class="el-icon-warning-outline"></i>
          <h3>处理失败</h3>
          <p>{{ analysisError }}</p>
          <el-button type="primary" size="small" @click="resetAnalysis"
            >重新尝试</el-button
          >
        </div>
      </section>

      <section
        v-if="showResults && !analysisError && !batchMode"
        class="results-vertical"
      >
        <MindMap
          :image-url="mindmapImageUrl"
          @image-click="handleMindmapClick"
        />
        <SummaryPanel
          :summary-url="summaryFileUrl"
          :transcript-url="transcriptFileUrl"
          :audio-url="audioFileUrl"
        />
      </section>

      <section
        v-if="showResults && !analysisError && batchMode"
        class="results-vertical"
      >
        <BatchResults
          :batch-progress="batchProgress"
          :selected-result="selectedBatchResult"
          @mindmap-click="handleBatchMindmapClick"
        />
      </section>
    </main>

    <MindMapDialog ref="mindmapDialog" :image-url="currentMindmapUrl" />

    <AIConfigDialog
      :visible.sync="showAIConfig"
      :initial-config="aiConfig"
      @save="handleSaveAIConfig"
    />

    <EasterEggDialog :visible.sync="showEasterEgg" />

    <footer class="app-footer">
      <p>Powered by AI Technology • Vedio2Mind © 2026 Author CHH</p>
    </footer>
  </div>
</template>

<script>
import {mapState, mapGetters, mapMutations} from "vuex"
import FileUploader from "../components/FileUploader.vue"
import SummaryPanel from "../components/SummaryPanel.vue"
import MindMap from "../components/MindMap.vue"
import MindMapDialog from "../components/MindMapDialog.vue"
import MediaList from "../components/MediaList.vue"
import BatchResults from "../components/BatchResults.vue"
import AIConfigDialog from "../components/AIConfigDialog.vue"
import EasterEggDialog from "../components/EasterEggDialog.vue"

export default {
  name: "Home",
  components: {
    FileUploader,
    SummaryPanel,
    MindMap,
    MindMapDialog,
    MediaList,
    BatchResults,
    AIConfigDialog,
    EasterEggDialog,
  },
  data() {
    return {
      currentMindmapUrl: null,
      showAIConfig: false,
      showEasterEgg: false,
      easterEggClicks: 0,
      easterEggTimer: null,
      selectedMediaId: null,
      lastUrl: "",
      lastFileName: "",
      aiConfig: {
        model: "gpt-4",
        apiKey: "",
        endpoint: "",
        temperature: 0.7,
      },
      dailyUsage: {
        free: 66,
        used: 10,
      },
    }
  },
  computed: {
    ...mapState([
      "mediaFile",
      "isAnalyzing",
      "showResults",
      "analysisError",
      "processingProgress",
    ]),
    ...mapGetters([
      "mindmapImageUrl",
      "summaryFileUrl",
      "transcriptFileUrl",
      "audioFileUrl",
      "progressSteps",
      "currentStepIndex",
      "overallProgress",
      "batchMode",
      "batchTasks",
      "batchProgress",
      "batchResults",
      "batchOverallProgress",
      "batchTaskList",
    ]),
    mediaListItems() {
      const now = Date.now()
      if (this.batchMode) {
        const source = this.batchTaskList
        return source.map((item, index) => {
          const status =
            item.status === "failed"
              ? "error"
              : item.status === "completed" || item.status === "success"
              ? "completed"
              : item.status === "processing"
              ? "analyzing"
              : "pending"
          const progress =
            typeof item.progress === "number"
              ? Math.round(item.progress)
              : status === "completed"
              ? 100
              : 0
          return {
            id: item.taskId || `${item.url}-${index}`,
            url: item.url,
            name: item.url,
            type: "video",
            status,
            progress,
            timestamp: now - index * 1000,
            timeText: new Date(now - index * 1000).toLocaleTimeString("zh-CN"),
          }
        })
      }

      if (this.lastUrl || this.mediaFile) {
        const status = this.analysisError
          ? "error"
          : this.isAnalyzing
          ? "analyzing"
          : this.showResults
          ? "completed"
          : "pending"
        const progress =
          status === "completed"
            ? 100
            : status === "analyzing"
            ? this.overallProgress
            : 0
        const name = this.lastUrl || this.lastFileName || "本地媒体"
        return [
          {
            id: "single-media",
            url: this.lastUrl,
            name,
            type: this.mediaFile?.type || "video",
            status,
            progress,
            timestamp: now,
            timeText: new Date(now).toLocaleTimeString("zh-CN"),
          },
        ]
      }

      return []
    },
    selectedBatchResult() {
      if (!this.batchMode || this.batchTaskList.length === 0) return null

      const selectedTask =
        this.batchTaskList.find(
          (item, index) =>
            (item.taskId || `${item.url}-${index}`) === this.selectedMediaId,
        ) || this.batchTaskList[0]

      if (!selectedTask) return null

      // 构造符合 BatchResults 预期的对象
      const files = selectedTask.result?.files || {}
      return {
        url: selectedTask.url,
        status:
          selectedTask.status === "completed" ? "success" : selectedTask.status,
        error: selectedTask.error,
        files: {
          audio: files.audio ? this.getFileUrl(files.audio) : null,
          transcript: files.transcript
            ? this.getFileUrl(files.transcript)
            : null,
          summary: files.summary ? this.getFileUrl(files.summary) : null,
          mindmap: files.mindmap ? this.getFileUrl(files.mindmap) : null,
        },
      }
    },
  },
  methods: {
    ...mapMutations(["resetAnalysis"]),
    selectMedia(id) {
      this.selectedMediaId = id
    },
    openAIConfig() {
      this.showAIConfig = true
    },
    handleSaveAIConfig(config) {
      this.aiConfig = config
      localStorage.setItem(
        "vedio2mind-ai-config",
        JSON.stringify(this.aiConfig),
      )
      this.showAIConfig = false
      this.$message.success("AI 配置已保存")
    },
    handleBrandClick() {
      this.easterEggClicks += 1
      if (this.easterEggTimer) {
        clearTimeout(this.easterEggTimer)
      }
      if (this.easterEggClicks >= 5) {
        this.showEasterEgg = true
        this.easterEggClicks = 0
        this.easterEggTimer = null
        return
      }
      this.easterEggTimer = setTimeout(() => {
        this.easterEggClicks = 0
      }, 1500)
    },
    handleFileSelect(file) {
      const url = URL.createObjectURL(file)
      const type = file.type.startsWith("video/") ? "video" : "audio"
      this.lastFileName = file.name
      this.lastUrl = ""
      this.$store.commit("setMediaFile", {src: url, type})
      this.$store.dispatch("startAnalysis")
      setTimeout(() => {
        this.$store.dispatch("finishAnalysis")
      }, 2000)
    },
    async handleUrlSubmit(url) {
      if (!url || !url.trim()) {
        this.$message.warning("请输入有效的视频地址")
        return
      }

      const biliPattern = /(bilibili\.com|b23\.tv)/i
      if (!biliPattern.test(url)) {
        this.$message.warning("目前仅支持B站视频地址")
        return
      }

      try {
        this.lastUrl = url.trim()
        this.lastFileName = ""
        this.$message.info("开始处理视频，请稍候...")
        await this.$store.dispatch("analyzeVideo", url)
        this.$message.success("视频处理完成！")
      } catch (error) {
        this.$message.error(`处理失败: ${error.message}`)
      }
    },
    async handleBatchSubmit(urls) {
      if (!urls || urls.length === 0) {
        this.$message.warning("请输入至少一个视频地址")
        return
      }

      const biliPattern = /(bilibili\.com|b23\.tv)/i
      const invalidUrls = urls.filter((url) => !biliPattern.test(url))
      if (invalidUrls.length > 0) {
        this.$message.warning(
          `以下地址不是有效的B站视频地址: ${invalidUrls.join(", ")}`,
        )
        return
      }

      try {
        this.$message.info(`开始批量处理 ${urls.length} 个视频，请稍候...`)
        await this.$store.dispatch("analyzeBatch", {urls, concurrency: 3})
        this.$message.success("批量处理完成！")
      } catch (error) {
        this.$message.error(`批量处理失败: ${error.message}`)
      }
    },
    getFileUrl(path) {
      if (!path) return ""
      if (path.startsWith("http")) return path
      const baseUrl = process.env.VUE_APP_API_URL || ""
      return `${baseUrl}${path}`
    },
    handleMindmapClick() {
      this.currentMindmapUrl = this.mindmapImageUrl
      this.$refs.mindmapDialog.open()
    },
    handleBatchMindmapClick(imageUrl) {
      this.currentMindmapUrl = imageUrl
      this.$refs.mindmapDialog.open()
    },
  },
  watch: {
    mediaListItems(newVal) {
      if (!newVal.length) {
        this.selectedMediaId = null
        return
      }
      const exists = newVal.some((item) => item.id === this.selectedMediaId)
      if (!exists) {
        this.selectedMediaId = newVal[0].id
      }
    },
  },
  created() {
    const saved = localStorage.getItem("ai-config")
    if (saved) {
      try {
        this.aiConfig = {...this.aiConfig, ...JSON.parse(saved)}
      } catch (error) {
        this.aiConfig = {...this.aiConfig}
      }
    }
  },
}
</script>

<style scoped>
.error-section {
  display: flex;
  justify-content: center;
  padding: 40px 20px;
}

.error-card {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 16px;
  padding: 40px;
  text-align: center;
  max-width: 400px;
}

.error-card i {
  font-size: 48px;
  color: #ef4444;
  margin-bottom: 16px;
}

.error-card h3 {
  color: #ef4444;
  margin-bottom: 12px;
}

.error-card p {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 20px;
}

.results-vertical {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
</style>
