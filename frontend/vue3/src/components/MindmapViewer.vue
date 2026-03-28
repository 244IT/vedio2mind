<script setup lang="ts">
import { computed } from 'vue';
import { useMindmapStore } from '../stores/mindmap';
import { storeToRefs } from 'pinia';
import { Image, Spin, Empty, Alert } from 'ant-design-vue';

const store = useMindmapStore();
const { mindmapUrl, loading, error } = storeToRefs(store);

// 计算是否显示占位符
const showPlaceholder = computed(() => !loading.value && !mindmapUrl.value && !error.value);
</script>

<template>
  <div class="mindmap-viewer">
    <!-- 加载中 -->
    <div v-if="loading" class="loading-container">
      <Spin tip="正在处理视频生成思维导图，请耐心等待..." size="large" />
    </div>

    <!-- 错误信息 -->
    <div v-if="error" class="error-container">
      <Alert message="处理失败" :description="error" type="error" show-icon />
    </div>

    <!-- 思维导图 -->
    <div v-if="mindmapUrl" class="image-container">
      <Image
        :src="mindmapUrl"
        :preview="true"
        alt="视频思维导图"
        style="max-width: 100%; height: auto;"
      />
    </div>

    <!-- 空状态 -->
    <div v-if="showPlaceholder" class="placeholder-container">
      <Empty description="请输入B站视频链接开始生成思维导图" />
    </div>
  </div>
</template>

<style scoped>
.mindmap-viewer {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #fafafa;
  border-radius: 8px;
  overflow: auto;
  padding: 20px;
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
}

.image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}
</style>
