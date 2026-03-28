import { defineStore } from 'pinia';
import { ref } from 'vue';
import { processVideo, fetchMarkdown, type BackendResponse } from '../api';

export const useMindmapStore = defineStore('mindmap', () => {
  // State
  const url = ref<string>('');
  const mindmapUrl = ref<string>('');
  const markdownContent = ref<string>('');
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Actions
  const fetchData = async (videoUrl: string) => {
    loading.value = true;
    error.value = null;
    mindmapUrl.value = '';
    markdownContent.value = '';
    url.value = videoUrl;

    try {
      const response: BackendResponse = await processVideo(videoUrl);
      
      if (response.status === 'success') {
        // 设置思维导图 URL
        if (response.data.final_path) {
          mindmapUrl.value = response.data.final_path;
        } else if (response.data.files && response.data.files.mindmap) {
          mindmapUrl.value = response.data.files.mindmap;
        }

        // 获取并设置 Markdown 内容
        let markdownUrl = '';
        if (response.data.files) {
          if (response.data.files.summary) {
            markdownUrl = response.data.files.summary;
          } else if (response.data.files.transcript) {
            markdownUrl = response.data.files.transcript;
          }
        }

        if (markdownUrl) {
          const content = await fetchMarkdown(markdownUrl);
          markdownContent.value = content;
        } else {
            markdownContent.value = "未找到 Markdown 内容";
        }

      } else {
        error.value = response.message || '处理失败';
      }

    } catch (err: any) {
      console.error('Failed to process video:', err);
      if (err.response && err.response.data && err.response.data.detail) {
        error.value = err.response.data.detail;
      } else {
        error.value = '处理视频时发生未知错误，请稍后重试。';
      }
    } finally {
      loading.value = false;
    }
  };

  return {
    url,
    mindmapUrl,
    markdownContent,
    loading,
    error,
    fetchData,
  };
});
