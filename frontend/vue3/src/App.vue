<script setup lang="ts">
import { ref } from 'vue';
import { useMindmapStore } from './stores/mindmap';
import MindmapViewer from './components/MindmapViewer.vue';
import MarkdownViewer from './components/MarkdownViewer.vue';
import { Layout, InputSearch, Row, Col, Space } from 'ant-design-vue';

const store = useMindmapStore();
const url = ref('');

const onSearch = (value: string) => {
  if (value) {
    store.fetchData(value);
  }
};
</script>

<template>
  <a-layout class="layout">
    <a-layout-header class="header">
      <div class="logo">Bili2Mind</div>
      <div class="search-container">
        <a-input-search
          v-model:value="url"
          placeholder="输入 Bilibili 视频链接，如 https://www.bilibili.com/video/BV1xx411c7mD"
          enter-button="生成思维导图"
          size="large"
          @search="onSearch"
          style="width: 600px"
        />
      </div>
    </a-layout-header>
    <a-layout-content style="padding: 20px 50px">
      <div class="site-layout-content">
        <a-row :gutter="[16, 16]">
          <!-- 左侧：思维导图 -->
          <a-col :span="12">
            <MindmapViewer />
          </a-col>
          <!-- 右侧：Markdown 内容 -->
          <a-col :span="12">
            <MarkdownViewer />
          </a-col>
        </a-row>
      </div>
    </a-layout-content>
    <a-layout-footer style="text-align: center">
      Bili2Mind ©2026 Created by Trae & AI Assistant
    </a-layout-footer>
  </a-layout>
</template>

<style scoped>
.layout {
  min-height: 100vh;
}

.header {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
  margin-right: 40px;
}

.search-container {
  flex: 1;
  display: flex;
  justify-content: center;
}

.site-layout-content {
  background: #fff;
  padding: 24px;
  min-height: calc(100vh - 64px - 70px - 40px); /* header - footer - padding */
}
</style>
