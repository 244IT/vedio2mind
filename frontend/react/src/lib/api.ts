export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const endpoints = {
  processVideo: `${API_BASE_URL}/api/process-video`,
};

export async function processVideo(url: string) {
  const response = await fetch(endpoints.processVideo, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "处理视频失败");
  }

  return response.json();
}
