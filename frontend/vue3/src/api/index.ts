import axios from "axios"

// 定义后端返回的数据结构
export interface BackendResponse {
  status: string
  message: string
  data: {
    files: {
      audio?: string
      transcript?: string
      summary?: string
      mindmap?: string
    }
    final_path?: string
  }
}

// 创建 axios 实例
const api = axios.create({
  baseURL: "", // 使用相对路径，以便代理生效
  timeout: 600000, // 视频处理可能需要较长时间，设置较长的超时时间
})

/**
 * 调用后端处理视频接口
 * @param url B站视频链接
 * @returns Promise<BackendResponse>
 */
export const processVideo = async (url: string): Promise<BackendResponse> => {
  const response = await api.post<BackendResponse>("/api/process-video", {url})
  return response.data
}

/**
 * 获取 Markdown 文件内容
 * @param url Markdown 文件链接
 * @returns Promise<string>
 */
export const fetchMarkdown = async (url: string): Promise<string> => {
  const response = await axios.get<string>(url)
  return response.data
}
