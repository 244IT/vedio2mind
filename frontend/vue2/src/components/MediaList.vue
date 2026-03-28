<template>
  <div class="media-list">
    <div class="media-list-header">
      <div class="media-list-title">
        <span class="media-list-indicator"></span>
        <h2>媒体列表</h2>
        <span class="media-list-count">({{ items.length }})</span>
      </div>
    </div>
    <div class="media-list-items">
      <div
        v-for="item in items"
        :key="item.id"
        class="media-item"
        :class="{selected: item.id === selectedId}"
        @click="handleSelect(item.id)"
      >
        <div class="media-item-icon">
          <i
            :class="
              item.type === 'video'
                ? 'el-icon-video-camera'
                : 'el-icon-headset'
            "
          ></i>
        </div>
        <div class="media-item-body">
          <div class="media-item-top">
            <div class="media-item-name">{{ item.name }}</div>
            <div class="media-item-status">
              <i v-if="item.status === 'completed'" class="el-icon-success"></i>
              <i
                v-else-if="item.status === 'analyzing'"
                class="el-icon-loading"
              ></i>
              <i v-else-if="item.status === 'error'" class="el-icon-error"></i>
              <span v-else class="media-pending-dot"></span>
            </div>
          </div>
          <div class="media-item-meta">
            <span>{{ item.type === "video" ? "视频" : "音频" }}</span>
            <span>•</span>
            <span>{{ item.timeText }}</span>
          </div>
          <div
            v-if="item.status === 'analyzing' || item.status === 'pending'"
            class="media-item-progress"
          >
            <div class="progress-row">
              <span>{{
                item.status === "analyzing" ? "分析中..." : "等待中..."
              }}</span>
              <span>{{ item.progress }}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" :style="{width: item.progress + '%'}">
                <div class="progress-glow"></div>
              </div>
            </div>
          </div>
          <div v-if="item.status === 'completed'" class="media-item-done">
            <i class="el-icon-video-play"></i>
            <span>分析完成</span>
          </div>
          <div v-if="item.status === 'error'" class="media-item-error">
            <span>分析失败，请重试</span>
          </div>
        </div>
        <div v-if="item.id === selectedId" class="media-item-marker"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "MediaList",
  props: {
    items: {
      type: Array,
      default: () => [],
    },
    selectedId: {
      type: String,
      default: null,
    },
  },
  methods: {
    handleSelect(id) {
      this.$emit("select", id)
    },
  },
}
</script>

<style scoped>
.media-list {
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(34, 211, 238, 0.25);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 0 24px rgba(34, 211, 238, 0.15);
}

.media-list-header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.media-list-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: rgba(224, 242, 254, 0.9);
}

.media-list-title h2 {
  margin: 0;
  font-size: 18px;
}

.media-list-indicator {
  width: 4px;
  height: 20px;
  background: linear-gradient(180deg, #22d3ee, #a855f7);
  border-radius: 999px;
}

.media-list-count {
  font-size: 12px;
  color: rgba(34, 211, 238, 0.6);
}

.media-list-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.media-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(34, 211, 238, 0.15);
  cursor: pointer;
  transition: all 0.2s ease;
}

.media-item:hover {
  border-color: rgba(34, 211, 238, 0.45);
  box-shadow: 0 0 16px rgba(34, 211, 238, 0.2);
}

.media-item.selected {
  background: linear-gradient(
    90deg,
    rgba(34, 211, 238, 0.18),
    rgba(168, 85, 247, 0.18)
  );
  border-color: rgba(34, 211, 238, 0.6);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.35);
}

.media-item-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(34, 211, 238, 0.12);
  color: #22d3ee;
  flex-shrink: 0;
}

.media-item-body {
  flex: 1;
  min-width: 0;
}

.media-item-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.media-item-name {
  font-size: 14px;
  font-weight: 600;
  color: rgba(224, 242, 254, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.media-item-status i {
  color: #22d3ee;
}

.media-item-status .el-icon-success {
  color: #22c55e;
}

.media-item-status .el-icon-error {
  color: #ef4444;
}

.media-pending-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  border: 2px solid rgba(34, 211, 238, 0.3);
  display: inline-block;
}

.media-item-meta {
  margin-top: 4px;
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: rgba(34, 211, 238, 0.5);
}

.media-item-progress {
  margin-top: 12px;
}

.progress-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(34, 211, 238, 0.7);
  margin-bottom: 6px;
}

.progress-track {
  height: 6px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #22d3ee, #a855f7);
  border-radius: 999px;
  position: relative;
  transition: width 0.3s ease;
}

.progress-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.35),
    transparent
  );
  animation: shimmer 1.6s linear infinite;
}

.media-item-done {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(34, 197, 94, 0.7);
}

.media-item-error {
  margin-top: 10px;
  font-size: 12px;
  color: rgba(239, 68, 68, 0.7);
}

.media-item-marker {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 48px;
  border-radius: 0 8px 8px 0;
  background: linear-gradient(180deg, #22d3ee, #a855f7);
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
</style>
