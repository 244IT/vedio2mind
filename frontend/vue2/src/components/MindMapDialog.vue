<template>
  <el-dialog
    :visible.sync="visible"
    title="思维导图"
    width="90%"
    top="5vh"
    custom-class="mindmap-dialog"
    :close-on-click-modal="true"
    @close="handleClose"
    @opened="initZoom"
  >
    <div class="dialog-toolbar">
      <el-button-group>
        <el-button size="small" @click="zoomOut" :disabled="scale <= 0.5">
          <i class="el-icon-zoom-out"></i> 缩小
        </el-button>
        <el-button size="small" @click="resetZoom">
          <i class="el-icon-refresh"></i> 重置
        </el-button>
        <el-button size="small" @click="zoomIn" :disabled="scale >= 3">
          <i class="el-icon-zoom-in"></i> 放大
        </el-button>
      </el-button-group>
      <span class="zoom-level">{{ Math.round(scale * 100) }}%</span>
    </div>
    <div 
      class="dialog-content" 
      ref="imageContainer"
      @wheel="handleWheel"
      @mousedown="startDrag"
      @mousemove="onDrag"
      @mouseup="endDrag"
      @mouseleave="endDrag"
    >
      <img
        v-if="imageUrl"
        :src="imageUrl"
        alt="思维导图"
        class="dialog-image"
        :style="imageStyle"
        @load="onImageLoad"
        draggable="false"
      />
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: "MindMapDialog",
  props: {
    imageUrl: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      visible: false,
      scale: 1,
      translateX: 0,
      translateY: 0,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragStartTranslateX: 0,
      dragStartTranslateY: 0,
    }
  },
  computed: {
    imageStyle() {
      return {
        transform: `translate(${this.translateX}px, ${this.translateY}px) scale(${this.scale})`,
        cursor: this.isDragging ? "grabbing" : "grab",
        transition: this.isDragging ? "none" : "transform 0.2s ease",
      }
    },
  },
  methods: {
    open() {
      this.visible = true
    },
    close() {
      this.visible = false
    },
    handleClose() {
      this.resetZoom()
      this.$emit("close")
    },
    initZoom() {
      this.scale = 1
      this.translateX = 0
      this.translateY = 0
    },
    resetZoom() {
      this.scale = 1
      this.translateX = 0
      this.translateY = 0
    },
    zoomIn() {
      if (this.scale < 3) {
        this.scale = Math.min(3, this.scale + 0.25)
      }
    },
    zoomOut() {
      if (this.scale > 0.5) {
        this.scale = Math.max(0.5, this.scale - 0.25)
      }
    },
    handleWheel(e) {
      e.preventDefault()
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      const newScale = Math.max(0.5, Math.min(3, this.scale + delta))
      this.scale = newScale
    },
    startDrag(e) {
      if (e.button !== 0) return
      this.isDragging = true
      this.dragStartX = e.clientX
      this.dragStartY = e.clientY
      this.dragStartTranslateX = this.translateX
      this.dragStartTranslateY = this.translateY
    },
    onDrag(e) {
      if (!this.isDragging) return
      const deltaX = e.clientX - this.dragStartX
      const deltaY = e.clientY - this.dragStartY
      this.translateX = this.dragStartTranslateX + deltaX
      this.translateY = this.dragStartTranslateY + deltaY
    },
    endDrag() {
      this.isDragging = false
    },
    onImageLoad() {
      this.initZoom()
    },
  },
}
</script>

<style>
.mindmap-dialog {
  background: rgba(10, 1, 24, 0.95) !important;
  border: 1px solid rgba(168, 85, 247, 0.3) !important;
  border-radius: 16px !important;
  max-width: 1400px !important;
}

.mindmap-dialog .el-dialog__header {
  border-bottom: 1px solid rgba(168, 85, 247, 0.2);
  padding: 16px 20px;
}

.mindmap-dialog .el-dialog__title {
  color: #c084fc !important;
  font-size: 18px;
}

.mindmap-dialog .el-dialog__headerbtn .el-dialog__close {
  color: rgba(255, 255, 255, 0.7);
}

.mindmap-dialog .el-dialog__headerbtn .el-dialog__close:hover {
  color: #c084fc;
}

.mindmap-dialog .el-dialog__body {
  padding: 16px 20px 20px;
}

.dialog-toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.dialog-toolbar .el-button-group .el-button {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);
}

.dialog-toolbar .el-button-group .el-button:hover {
  background: rgba(34, 211, 238, 0.2);
  border-color: rgba(34, 211, 238, 0.4);
  color: #22d3ee;
}

.dialog-toolbar .el-button-group .el-button:disabled {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.3);
}

.dialog-toolbar .el-button-group .el-button i {
  margin-right: 4px;
}

.zoom-level {
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;
  min-width: 50px;
}

.dialog-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  max-height: 70vh;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  user-select: none;
}

.dialog-image {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 4px;
}
</style>
