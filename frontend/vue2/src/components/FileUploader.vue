<template>
  <div class="uploader">
    <el-tabs v-model="activeTab" class="uploader-tabs">
      <el-tab-pane name="url">
        <span slot="label">
          <i class="el-icon-link"></i>
          在线地址
        </span>
        <div class="url-input-list">
          <div v-for="(url, index) in urls" :key="index" class="url-input-row">
            <el-input
              v-model="urls[index]"
              :placeholder="urlPlaceholder(index)"
              @keyup.enter.native="submitUrl"
              class="url-field"
            />
            <el-button
              v-if="index === 0"
              class="icon-button add"
              type="primary"
              @click="addUrlInput"
            >
              <i class="el-icon-plus"></i>
            </el-button>
            <el-button
              v-else
              class="icon-button remove"
              type="danger"
              @click="removeUrlInput(index)"
            >
              <i class="el-icon-close"></i>
            </el-button>
          </div>
        </div>
        <el-button
          class="primary-action"
          type="primary"
          @click="submitUrl"
          :disabled="validUrls.length === 0"
        >
          <i class="el-icon-magic-stick"></i>
          开始分析<span v-if="validUrls.length"
            >（{{ validUrls.length }}个）</span
          >
        </el-button>
        <p class="hint text-center">支持 YouTube, 直接视频链接等</p>
      </el-tab-pane>
      <el-tab-pane name="upload">
        <span slot="label">
          <i class="el-icon-upload"></i>
          上传文件
        </span>
        <div
          class="dropzone"
          :class="{dragging: isDragging}"
          @drop.prevent="handleDrop"
          @dragover.prevent="handleDragOver"
          @dragleave.prevent="handleDragLeave"
        >
          <input
            class="file-input"
            type="file"
            accept="audio/*,video/*"
            @change="handleFileChange"
          />
          <i class="el-icon-upload"></i>
          <p class="title">拖放音视频文件到此处</p>
          <p class="subtitle">或点击选择文件</p>
          <p class="hint">支持 MP4, MP3, WAV, MOV 等格式</p>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
export default {
  name: "FileUploader",
  data() {
    return {
      activeTab: "url",
      urls: [""],
      isDragging: false,
    }
  },
  computed: {
    validUrls() {
      return this.urls.map((u) => u.trim()).filter((u) => u.length > 0)
    },
  },
  methods: {
    urlPlaceholder(index) {
      return `输入音视频URL地址${
        this.urls.length > 1 ? ` #${index + 1}` : ""
      }...`
    },
    addUrlInput() {
      this.urls.push("")
    },
    removeUrlInput(index) {
      if (this.urls.length > 1) {
        this.urls.splice(index, 1)
      }
    },
    handleFileChange(event) {
      const file = event.target.files && event.target.files[0]
      if (file) {
        this.$emit("file-selected", file)
      }
    },
    handleDrop(event) {
      this.isDragging = false
      const file = event.dataTransfer.files && event.dataTransfer.files[0]
      if (file) {
        this.$emit("file-selected", file)
      }
    },
    handleDragOver() {
      this.isDragging = true
    },
    handleDragLeave() {
      this.isDragging = false
    },
    submitUrl() {
      if (this.validUrls.length === 1) {
        this.$emit("url-submit", this.validUrls[0])
        this.urls = [""]
        return
      }
      if (this.validUrls.length > 1) {
        this.$emit("batch-submit", [...this.validUrls])
        this.urls = [""]
      }
    },
  },
}
</script>

<style scoped>
::v-deep .url-field .el-input__inner {
  border-radius: 10px;
}
::v-deep #tab-upload {
  padding-right: 20px;
}
::v-deep #tab-url {
  padding-left: 20px;
}
::v-deep .uploader-tabs .el-tabs__header {
  padding: 4px !important;
}
::v-deep .el-tabs__active-bar {
  display: none;
}
::v-deep .el-tabs__nav-wrap::after {
  background-color: transparent;
}

.url-input-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.url-input-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-button {
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-button.add {
  background: linear-gradient(90deg, #22d3ee, #a855f7);
  color: #ffffff;
  box-shadow: 0 0 10px rgba(34, 211, 238, 0.5);
}

.icon-button.add:hover {
  background: linear-gradient(90deg, #67e8f9, #c084fc);
  color: #ffffff;
}

.icon-button.remove {
  background: rgba(239, 68, 68, 0.8);
  color: #ffffff;
  box-shadow: 0 0 10px rgba(239, 68, 68, 0.3);
}

.icon-button.remove:hover {
  background: #ef4444;
  color: #ffffff;
}

.primary-action {
  width: 100%;
  margin-top: 16px;
  background: linear-gradient(90deg, #22d3ee, #a855f7);
  border: none;
  color: #ffffff;
  box-shadow: 0 0 15px rgba(34, 211, 238, 0.5);
}

.primary-action:hover,
.primary-action:focus {
  background: linear-gradient(90deg, #67e8f9, #c084fc);
  color: #ffffff;
}

.primary-action.is-disabled,
.primary-action.is-disabled:hover,
.primary-action.is-disabled:focus {
  background: linear-gradient(90deg, #22d3ee, #a855f7);
  opacity: 0.5;
  box-shadow: none;
}
</style>
