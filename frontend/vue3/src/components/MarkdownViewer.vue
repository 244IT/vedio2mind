<script setup lang="ts">
import {computed, watch, ref} from "vue"
import {useMindmapStore} from "../stores/mindmap"
import {storeToRefs} from "pinia"
import {Card, Empty, Alert} from "ant-design-vue"
import MarkdownIt from "markdown-it"

const store = useMindmapStore()
const {markdownContent, loading, error} = storeToRefs(store)

// 计算是否显示占位符
const showPlaceholder = computed(
  () => !loading.value && !markdownContent.value && !error.value,
)

// 初始化 MarkdownIt
const md = new MarkdownIt()

// 渲染后的 HTML 内容
const htmlContent = ref("")

// 监听 Markdown 内容变化并重新渲染
watch(markdownContent, (newContent) => {
  if (newContent) {
    htmlContent.value = md.render(newContent)
  } else {
    htmlContent.value = ""
  }
})
</script>

<template>
  <div class="markdown-viewer">
    <!-- 加载中 -->
    <div v-if="loading" class="loading-container">
      <Card :loading="true" style="width: 100%; height: 100%" />
    </div>

    <!-- 错误信息 -->
    <div v-if="error" class="error-container">
      <Alert message="处理失败" :description="error" type="error" show-icon />
    </div>

    <!-- Markdown 内容 -->
    <div v-if="markdownContent" class="content-container">
      <Card title="视频总结与笔记" :bordered="false" class="markdown-card">
        <div v-html="htmlContent" class="markdown-body"></div>
      </Card>
    </div>

    <!-- 空状态 -->
    <div v-if="showPlaceholder" class="placeholder-container">
      <Empty description="请输入B站视频链接查看总结" />
    </div>
  </div>
</template>

<style scoped>
.markdown-viewer {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #fff;
  border-radius: 8px;
}

.loading-container,
.error-container,
.placeholder-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  padding: 20px;
}

.content-container {
  flex: 1;
  overflow: auto;
  padding: 10px;
}

.markdown-card {
  height: 100%;
  overflow-y: auto;
}

.markdown-body {
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  font-size: 16px;
  line-height: 1.6;
}

/* Markdown 样式增强 */
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.25;
}

.markdown-body :deep(p) {
  margin-top: 0;
  margin-bottom: 16px;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: 2em;
  margin-top: 0;
  margin-bottom: 16px;
}

.markdown-body :deep(blockquote) {
  padding: 0 1em;
  color: #6a737d;
  border-left: 0.25em solid #dfe2e5;
  margin: 0;
  margin-bottom: 16px;
}

.markdown-body :deep(pre) {
  padding: 16px;
  overflow: auto;
  font-size: 85%;
  line-height: 1.45;
  background-color: #f6f8fa;
  border-radius: 6px;
  margin-bottom: 16px;
}

.markdown-body :deep(code) {
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 85%;
  background-color: rgba(27, 31, 35, 0.05);
  border-radius: 6px;
}
</style>
