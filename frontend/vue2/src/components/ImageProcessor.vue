<template>
  <div class="card image-card">
    <div class="card-header">
      <div class="card-title">
        <i class="el-icon-picture"></i>
        <span>图片智能分析</span>
      </div>
      <p class="card-desc">输入图片 URL，AI 将为您分析图片内容</p>
    </div>
    <div class="card-content">
      <form class="image-form" @submit.prevent="handleSubmit">
        <div class="image-row">
          <el-input
            v-model="url"
            placeholder="请输入图片 URL (例如: https://example.com/image.jpg)"
            :disabled="loading"
            class="image-input"
          />
          <el-button :loading="loading" type="primary" class="image-button" native-type="submit">
            {{ loading ? "分析中" : "开始分析" }}
          </el-button>
        </div>
        <div v-if="error" class="alert error">
          <i class="el-icon-warning"></i>
          <span>{{ error }}</span>
        </div>
        <div v-if="result" class="result">
          <div class="alert success">
            <i class="el-icon-circle-check"></i>
            <span>{{ result.message }}</span>
          </div>
          <div class="result-grid">
            <div class="preview">
              <h3>图片预览</h3>
              <div class="preview-box">
                <img :src="result.data.image_info.url" alt="Preview" @error="handleImageError" />
              </div>
              <div class="meta">
                <div>宽: {{ result.data.image_info.width }}px</div>
                <div>高: {{ result.data.image_info.height }}px</div>
                <div>格式: {{ result.data.image_info.format }}</div>
              </div>
            </div>
            <div class="analysis">
              <div class="analysis-block">
                <h3>AI 分析结果</h3>
                <p>{{ result.data.analysis }}</p>
              </div>
              <div class="analysis-block">
                <h3>标签</h3>
                <div class="tags">
                  <span v-for="(tag, index) in result.data.tags" :key="index">#{{ tag }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import {processImage} from "../api/image"

export default {
  name: "ImageProcessor",
  data() {
    return {
      url: "",
      loading: false,
      error: null,
      result: null,
    }
  },
  methods: {
    validateUrl(value) {
      try {
        new URL(value)
        return true
      } catch (error) {
        return false
      }
    },
    async handleSubmit() {
      if (!this.url) {
        this.error = "请输入图片地址"
        return
      }
      if (!this.validateUrl(this.url)) {
        this.error = "请输入有效的 URL 地址 (以 http:// 或 https:// 开头)"
        return
      }
      this.loading = true
      this.error = null
      this.result = null
      try {
        const response = await processImage(this.url)
        this.result = response
      } catch (error) {
        this.error = error.message || "请求失败，请检查网络或后端服务"
      } finally {
        this.loading = false
      }
    },
    handleImageError(event) {
      event.target.src = "https://placehold.co/600x400?text=Image+Load+Error"
    },
  },
}
</script>
