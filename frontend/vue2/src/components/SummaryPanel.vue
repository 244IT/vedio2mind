<template>
  <div class="summary-panel">
    <div class="panel-title">
      <div class="panel-title-left">
        <span class="panel-indicator"></span>
        <i class="el-icon-magic-stick"></i>
        <div class="panel-title-text">
          <h2 class="panel-heading">AI 智能总结</h2>
          <p class="panel-subtitle">提炼核心内容与要点</p>
        </div>
      </div>
      <div v-if="summaryUrl" class="action-buttons">
        <el-button
          type="text"
          size="small"
          @click="openSummary"
          class="open-btn"
        >
          <i class="el-icon-document"></i> 查看原文
        </el-button>
      </div>
    </div>

    <div v-if="audioUrl" class="audio-entry">
      <el-button
        type="primary"
        size="small"
        plain
        @click="openAudioDialog"
        class="audio-btn"
      >
        <i class="el-icon-headset"></i>
        <span>播放音频</span>
      </el-button>
    </div>

    <div v-if="loading" class="loading-state">
      <i class="el-icon-loading"></i>
      <span>正在加载摘要...</span>
    </div>

    <div v-else-if="loadError" class="error-state">
      <i class="el-icon-warning-outline"></i>
      <span>加载失败</span>
      <el-button type="text" size="small" @click="fetchSummary">重试</el-button>
    </div>

    <div v-else-if="summaryContent" class="summary-content">
      <div class="info-cards">
        <div class="info-card cyan">
          <div class="icon">
            <i class="el-icon-document"></i>
          </div>
          <div>
            <p>标题</p>
            <span>{{ summaryData.title || "视频摘要" }}</span>
          </div>
        </div>

        <div class="info-card purple">
          <div class="icon">
            <i class="el-icon-time"></i>
          </div>
          <div>
            <p>状态</p>
            <span>{{ summaryData.status || "已完成" }}</span>
          </div>
        </div>

        <div class="info-card pink">
          <div class="icon">
            <i class="el-icon-collection-tag"></i>
          </div>
          <div>
            <p>文件</p>
            <div class="tag-row">
              <span>Markdown</span>
            </div>
          </div>
        </div>
      </div>

      <div class="summary-card cyan">
        <h3>内容摘要</h3>
        <div class="markdown-content" v-html="renderedContent"></div>
      </div>
    </div>

    <div v-else class="default-content">
      <div class="info-cards">
        <div class="info-card cyan">
          <div class="icon">
            <i class="el-icon-document"></i>
          </div>
          <div>
            <p>标题</p>
            <span>{{ data.title }}</span>
          </div>
        </div>

        <div class="info-card purple">
          <div class="icon">
            <i class="el-icon-time"></i>
          </div>
          <div>
            <p>时长</p>
            <span>{{ data.duration }}</span>
          </div>
        </div>

        <div class="info-card pink">
          <div class="icon">
            <i class="el-icon-collection-tag"></i>
          </div>
          <div>
            <p>标签</p>
            <div class="tag-row">
              <span
                v-for="(tag, index) in data.tags.slice(0, 2)"
                :key="index"
                >{{ tag }}</span
              >
            </div>
          </div>
        </div>
      </div>

      <div class="summary-card cyan">
        <h3>内容摘要</h3>
        <p>{{ data.summary }}</p>
      </div>

      <div class="summary-card purple">
        <h3>关键要点</h3>
        <ul>
          <li v-for="(point, index) in data.keyPoints" :key="index">
            <span class="index">{{ index + 1 }}</span>
            <span>{{ point }}</span>
          </li>
        </ul>
      </div>
    </div>

    <el-dialog
      :visible.sync="audioDialogVisible"
      title="音频播放"
      width="500px"
      top="30vh"
      custom-class="audio-dialog"
      :close-on-click-modal="true"
      @close="audioDialogVisible = false"
    >
      <div class="audio-dialog-content">
        <div class="audio-icon">
          <i class="el-icon-headset"></i>
        </div>
        <audio
          v-if="audioDialogVisible && audioUrl"
          :src="audioUrl"
          controls
          class="audio-player"
          preload="metadata"
        />
        <p class="audio-tip">视频提取的音频内容</p>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "SummaryPanel",
  props: {
    summaryUrl: {
      type: String,
      default: null,
    },
    transcriptUrl: {
      type: String,
      default: null,
    },
    audioUrl: {
      type: String,
      default: null,
    },
    data: {
      type: Object,
      default: () => ({
        title: "等待分析",
        duration: "--:--",
        tags: [],
        summary: "请输入视频地址开始分析",
        keyPoints: [],
      }),
    },
  },
  data() {
    return {
      loading: false,
      loadError: false,
      summaryContent: "",
      summaryData: {
        title: "",
        status: "",
      },
      audioDialogVisible: false,
    }
  },
  computed: {
    renderedContent() {
      if (!this.summaryContent) return ""
      return this.simpleMarkdown(this.summaryContent)
    },
  },
  watch: {
    summaryUrl: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.fetchSummary()
        }
      },
    },
  },
  methods: {
    async fetchSummary() {
      if (!this.summaryUrl) return

      this.loading = true
      this.loadError = false

      try {
        const response = await fetch(this.summaryUrl)
        if (!response.ok) throw new Error("Failed to fetch")

        this.summaryContent = await response.text()
        this.extractMetadata()
      } catch (error) {
        console.error("Failed to fetch summary:", error)
        this.loadError = true
      } finally {
        this.loading = false
      }
    },
    extractMetadata() {
      const lines = this.summaryContent.split("\n")
      for (const line of lines) {
        if (line.startsWith("# ")) {
          this.summaryData.title = line.replace("# ", "").trim()
        }
      }
      this.summaryData.status = "已完成"
    },
    simpleMarkdown(text) {
      return text
        .replace(/^### (.*$)/gim, "<h4>$1</h4>")
        .replace(/^## (.*$)/gim, "<h3>$1</h3>")
        .replace(/^# (.*$)/gim, "<h2>$1</h2>")
        .replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>")
        .replace(/\*(.*)\*/gim, "<em>$1</em>")
        .replace(/^- (.*$)/gim, "<li>$1</li>")
        .replace(/\n/gim, "<br>")
    },
    openSummary() {
      if (this.summaryUrl) {
        window.open(this.summaryUrl, "_blank")
      }
    },
    openAudioDialog() {
      this.audioDialogVisible = true
    },
  },
}
</script>

<style scoped>
.panel-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.panel-title-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.panel-indicator {
  width: 4px;
  height: 32px;
  border-radius: 999px;
  background: linear-gradient(180deg, #22d3ee, #a855f7);
}

.panel-title-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.panel-heading {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(90deg, #22d3ee, #a855f7);
  -webkit-background-clip: text;
  color: transparent;
}

.panel-subtitle {
  margin: 0;
  font-size: 12px;
  color: rgba(224, 242, 254, 0.6);
}

.panel-title-left i {
  font-size: 22px;
  color: #22d3ee;
}

.action-buttons {
  margin-left: auto;
}

.open-btn {
  color: rgba(255, 255, 255, 0.7);
  padding: 4px 8px;
}

.open-btn:hover {
  color: #22d3ee;
}

.audio-entry {
  margin-top: 12px;
  margin-bottom: 16px;
}

.audio-btn {
  background: rgba(34, 211, 238, 0.1);
  border-color: rgba(34, 211, 238, 0.3);
  color: #22d3ee;
}

.audio-btn:hover {
  background: rgba(34, 211, 238, 0.2);
  border-color: #22d3ee;
  color: #22d3ee;
}

.audio-btn i {
  margin-right: 6px;
}

.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.loading-state i,
.error-state i {
  font-size: 32px;
}

.error-state {
  color: #ef4444;
}

.summary-content,
.default-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.markdown-content {
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.85);
}

.markdown-content :deep(h2) {
  color: #22d3ee;
  margin: 16px 0 8px;
  font-size: 18px;
}

.markdown-content :deep(h3) {
  color: #a855f7;
  margin: 14px 0 6px;
  font-size: 16px;
}

.markdown-content :deep(h4) {
  color: rgba(255, 255, 255, 0.9);
  margin: 12px 0 4px;
  font-size: 14px;
}

.markdown-content :deep(li) {
  margin: 4px 0;
  padding-left: 8px;
}

.markdown-content :deep(strong) {
  color: #22d3ee;
}

.markdown-content :deep(br) {
  display: block;
  content: "";
  margin-top: 4px;
}
</style>

<style>
.audio-dialog {
  background: rgba(10, 1, 24, 0.95) !important;
  border: 1px solid rgba(34, 211, 238, 0.3) !important;
  border-radius: 16px !important;
}

.audio-dialog .el-dialog__header {
  border-bottom: 1px solid rgba(34, 211, 238, 0.2);
  padding: 16px 20px;
}

.audio-dialog .el-dialog__title {
  color: #22d3ee !important;
  font-size: 18px;
}

.audio-dialog .el-dialog__headerbtn .el-dialog__close {
  color: rgba(255, 255, 255, 0.7);
}

.audio-dialog .el-dialog__headerbtn .el-dialog__close:hover {
  color: #22d3ee;
}

.audio-dialog .el-dialog__body {
  padding: 24px;
}

.audio-dialog-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.audio-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(168, 85, 247, 0.2));
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid rgba(34, 211, 238, 0.3);
}

.audio-icon i {
  font-size: 36px;
  color: #22d3ee;
}

.audio-player {
  width: 100%;
  max-width: 400px;
  height: 40px;
  border-radius: 20px;
  outline: none;
}

.audio-player::-webkit-media-controls-panel {
  background: rgba(34, 211, 238, 0.1);
  border-radius: 20px;
}

.audio-tip {
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
  margin: 0;
}
</style>
