<template>
  <div class="mindmap">
    <div class="panel-title purple">
      <div class="title-left">
        <i class="el-icon-connection"></i>
        <h2>思维导图</h2>
      </div>
      <div v-if="imageUrl" class="action-buttons">
        <div class="zoom-controls">
          <el-button
            type="text"
            size="small"
            @click="zoomOut"
            :disabled="scale <= 0.5"
            class="zoom-btn"
          >
            <i class="el-icon-zoom-out"></i>
          </el-button>
          <el-button
            type="text"
            size="small"
            @click="resetZoom"
            class="zoom-reset"
          >
            {{ Math.round(scale * 100) }}%
          </el-button>
          <el-button
            type="text"
            size="small"
            @click="zoomIn"
            :disabled="scale >= 3"
            class="zoom-btn"
          >
            <i class="el-icon-zoom-in"></i>
          </el-button>
        </div>
        <el-button
          type="text"
          size="small"
          @click="openFullscreen"
          class="open-btn"
        >
          <i class="el-icon-full-screen"></i>
        </el-button>
        <el-button
          type="text"
          size="small"
          @click="downloadImage"
          class="download-btn"
        >
          <i class="el-icon-download"></i> 下载
        </el-button>
      </div>
    </div>

    <div class="mindmap-content">
      <div
        v-if="imageUrl"
        class="mindmap-image-container"
        :class="{clickable: true}"
      >
        <div
          class="mindmap-image-inner"
          :style="{transform: `scale(${scale})`}"
        >
          <img
            :src="imageUrl"
            alt="思维导图"
            class="mindmap-image"
            @load="onImageLoad"
            @error="onImageError"
          />
        </div>
        <div class="click-hint" @click="handleImageClick">
          <i class="el-icon-full-screen"></i>
          <span>点击全屏</span>
        </div>
        <div v-if="scale !== 1" class="scale-indicator">
          {{ Math.round(scale * 100) }}%
        </div>
        <div v-if="loading" class="image-loading">
          <i class="el-icon-loading"></i>
          <span>加载中...</span>
        </div>
        <div v-if="loadError" class="image-error">
          <i class="el-icon-warning-outline"></i>
          <span>图片加载失败</span>
        </div>
      </div>

      <div v-else class="mindmap-canvas">
        <svg class="edges" :width="canvasWidth" :height="canvasHeight">
          <line
            v-for="edge in edges"
            :key="edge.id"
            :x1="edge.source.x"
            :y1="edge.source.y"
            :x2="edge.target.x"
            :y2="edge.target.y"
            :stroke="edge.color"
            stroke-width="2"
          />
        </svg>
        <div
          v-for="node in nodes"
          :key="node.id"
          class="node"
          :class="node.levelClass"
          :style="{left: node.x + 'px', top: node.y + 'px'}"
        >
          {{ node.label }}
        </div>
      </div>
    </div>
    <p v-if="imageUrl" class="mindmap-hint">
      提示：使用缩放按钮调整视图，点击全屏查看完整细节
    </p>
  </div>
</template>

<script>
export default {
  name: "MindMap",
  props: {
    imageUrl: {
      type: String,
      default: null,
    },
    data: {
      type: Object,
      default: () => ({
        id: "root",
        label: "等待分析",
        children: [],
      }),
    },
  },
  data() {
    return {
      canvasWidth: 900,
      canvasHeight: 600,
      loading: true,
      loadError: false,
      scale: 1,
    }
  },
  computed: {
    nodes() {
      const nodes = []
      let nodeId = 0
      const processNode = (
        node,
        level,
        parentId,
        index = 0,
        siblingsCount = 1,
      ) => {
        const id = `node-${nodeId++}`
        const x = level * 300 + 40
        const y =
          index * 150 + 60 + (this.canvasHeight - siblingsCount * 150) / 2
        nodes.push({
          id,
          label: node.label,
          x,
          y,
          level,
          levelClass:
            level === 0 ? "root" : level === 1 ? "level-1" : "level-2",
          parentId,
        })
        if (node.children && node.children.length) {
          node.children.forEach((child, childIndex) => {
            processNode(child, level + 1, id, childIndex, node.children.length)
          })
        }
      }
      processNode(this.data, 0)
      return nodes
    },
    edges() {
      const edges = []
      const nodeMap = new Map(this.nodes.map((node) => [node.id, node]))
      this.nodes.forEach((node) => {
        if (node.parentId) {
          const parent = nodeMap.get(node.parentId)
          if (parent) {
            edges.push({
              id: `edge-${node.parentId}-${node.id}`,
              source: {x: parent.x + 120, y: parent.y + 30},
              target: {x: node.x, y: node.y + 30},
              color: node.level === 1 ? "#22d3ee" : "#a855f7",
            })
          }
        }
      })
      return edges
    },
  },
  methods: {
    onImageLoad() {
      this.loading = false
      this.loadError = false
    },
    onImageError() {
      this.loading = false
      this.loadError = true
    },
    handleImageClick() {
      if (this.imageUrl && !this.loading && !this.loadError) {
        this.$emit("image-click")
      }
    },
    zoomIn() {
      this.scale = Math.min(3, Number((this.scale + 0.25).toFixed(2)))
    },
    zoomOut() {
      this.scale = Math.max(0.5, Number((this.scale - 0.25).toFixed(2)))
    },
    resetZoom() {
      this.scale = 1
    },
    downloadImage() {
      if (!this.imageUrl) return
      const link = document.createElement("a")
      link.href = this.imageUrl
      link.download = "mindmap.png"
      link.target = "_blank"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },
    openFullscreen() {
      if (this.imageUrl) {
        this.$emit("image-click")
      }
    },
  },
  watch: {
    imageUrl(newVal) {
      if (newVal) {
        this.loading = true
        this.loadError = false
        this.scale = 1
      }
    },
  },
}
</script>

<style scoped>
.panel-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.action-buttons {
  margin-left: auto;
  display: flex;
  gap: 8px;
  align-items: center;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(168, 85, 247, 0.2);
  border-radius: 999px;
  padding: 2px 6px;
}

.zoom-btn {
  color: #a855f7 !important;
  padding: 6px 8px !important;
}

.zoom-reset {
  color: rgba(255, 255, 255, 0.8) !important;
  padding: 6px 10px !important;
}

.download-btn {
  color: #22d3ee !important;
  padding: 6px 8px !important;
}

.open-btn {
  color: #10b981 !important;
  padding: 6px 8px !important;
}

.mindmap-content {
  position: relative;
  min-height: 400px;
}

.mindmap-image-container {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.mindmap-image-inner {
  transition: transform 0.2s ease;
  transform-origin: center center;
}

.mindmap-image-container.clickable {
  cursor: pointer;
}

.mindmap-image-container.clickable:hover {
  background: rgba(0, 0, 0, 0.3);
  box-shadow: 0 0 30px rgba(168, 85, 247, 0.3);
}

.mindmap-image-container.clickable:hover .click-hint {
  opacity: 1;
}

.click-hint {
  position: absolute;
  bottom: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(168, 85, 247, 0.8);
  border-radius: 20px;
  color: white;
  font-size: 13px;
  opacity: 0;
  transition: opacity 0.3s ease;
  cursor: pointer;
}

.click-hint i {
  font-size: 16px;
}

.mindmap-image {
  max-width: 100%;
  max-height: 600px;
  object-fit: contain;
  border-radius: 8px;
}

.scale-indicator {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(10, 1, 24, 0.8);
  border: 1px solid rgba(168, 85, 247, 0.3);
}

.image-loading,
.image-error {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: rgba(255, 255, 255, 0.7);
}

.image-loading i,
.image-error i {
  font-size: 32px;
}

.image-error {
  color: #ef4444;
}

.mindmap-hint {
  margin-top: 12px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
}
</style>
