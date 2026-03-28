<template>
  <div class="batch-results">
    <div class="batch-results-header">
      <div class="batch-title">
        <span class="batch-indicator"></span>
        <h3>批量处理结果</h3>
      </div>
      <div class="batch-summary">
        成功 {{ batchProgress.completed }} 个，失败
        {{ batchProgress.failed }} 个
      </div>
    </div>
    <div v-if="selectedResult" class="batch-result-item">
      <div class="result-header">
        <div
          class="result-status"
          :class="{
            'is-success': selectedResult.status === 'success',
            'is-error': selectedResult.status !== 'success',
          }"
        >
          <i
            v-if="selectedResult.status === 'success'"
            class="el-icon-success"
          ></i>
          <i v-else class="el-icon-error"></i>
          <span>{{ selectedResult.status === "success" ? "成功" : "失败" }}</span>
        </div>
        <div class="result-url">{{ selectedResult.url }}</div>
      </div>
      <div v-if="selectedResult.status === 'success'" class="result-content">
        <MindMap
          :image-url="selectedResult.files?.mindmap"
          @image-click="handleMindmapClick"
        />
        <SummaryPanel
          :summary-url="selectedResult.files?.summary"
          :transcript-url="selectedResult.files?.transcript"
          :audio-url="selectedResult.files?.audio"
        />
      </div>
      <div v-else class="result-error">
        <p>{{ selectedResult.error }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import MindMap from "./MindMap.vue"
import SummaryPanel from "./SummaryPanel.vue"

export default {
  name: "BatchResults",
  components: {
    MindMap,
    SummaryPanel,
  },
  props: {
    batchProgress: {
      type: Object,
      default: () => ({
        completed: 0,
        failed: 0,
      }),
    },
    selectedResult: {
      type: Object,
      default: null,
    },
  },
  methods: {
    handleMindmapClick() {
      this.$emit("mindmap-click", this.selectedResult?.files?.mindmap)
    },
  },
}
</script>

<style scoped>
.batch-results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.batch-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.batch-indicator {
  width: 4px;
  height: 24px;
  border-radius: 999px;
  background: linear-gradient(180deg, #22d3ee, #a855f7);
}

.batch-title h3 {
  font-size: 20px;
  font-weight: 600;
  color: #c084fc;
  margin: 0;
}

.batch-summary {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.batch-result-item {
  background: linear-gradient(
    135deg,
    rgba(34, 211, 238, 0.04),
    rgba(168, 85, 247, 0.08)
  );
  border: 1px solid rgba(168, 85, 247, 0.2);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.08);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.result-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid transparent;
}

.result-status.is-success {
  color: #10b981;
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.3);
}

.result-status.is-error {
  color: #f87171;
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.3);
}

.result-status .el-icon-success {
  color: #10b981;
}

.result-status .el-icon-error {
  color: #ef4444;
}

.result-url {
  flex: 1;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-error {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
  padding: 12px 16px;
}

.result-error p {
  color: #fca5a5;
  margin: 0;
  font-size: 13px;
}
</style>
