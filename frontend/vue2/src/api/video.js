import request from "./request";

const apiBaseURL = process.env.VUE_APP_API_URL || "";
const localGatewayBase = "/api";
const forceRemoteApi =
  String(process.env.VUE_APP_FORCE_REMOTE_API || "").toLowerCase() === "true";

const normalizeBaseUrl = (baseUrl) =>
  baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;

const resolveApiBaseURL = () => {
  if (forceRemoteApi && apiBaseURL) {
    return apiBaseURL;
  }

  const runtimeHost =
    typeof window !== "undefined" ? window.location.hostname : "";
  const isLocalRuntime =
    runtimeHost === "localhost" ||
    runtimeHost === "127.0.0.1" ||
    runtimeHost === "0.0.0.0";

  if (isLocalRuntime) {
    return localGatewayBase;
  }

  return apiBaseURL;
};

const buildApiUrl = (path) => {
  const baseUrl = normalizeBaseUrl(resolveApiBaseURL());
  if (!baseUrl) {
    return `${localGatewayBase}${path.startsWith("/") ? path : `/${path}`}`;
  }
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
};

const fallbackApiBases = ["http://127.0.0.1:8000", "http://localhost:8000"];

const buildApiCandidates = (path) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const primary = buildApiUrl(normalizedPath);
  const urls = [
    primary,
    `${localGatewayBase}${normalizedPath}`,
    normalizedPath,
    ...fallbackApiBases.map(
      (base) => `${normalizeBaseUrl(base)}${normalizedPath}`
    ),
  ];
  return Array.from(new Set(urls));
};

const openStreamWithFallback = async (path, payload) => {
  const candidates = buildApiCandidates(path);
  let lastError = null;

  for (const url of candidates) {
    try {
      const response = await fetch(url, {
        method: "POST",
        mode: "cors",
        cache: "no-cache",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        redirect: "follow",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return { response, url };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Connection error");
};

export async function processVideo(url) {
  return request.post("/process-video", { url });
}

export async function processImage(url) {
  return request.post("/process-image", { url });
}

export async function processBatch(urls, concurrency = 3) {
  return request.post("/process-batch", { urls, concurrency });
}

export function getFileUrl(relativePath) {
  if (!relativePath) return null;

  if (
    relativePath.startsWith("http://") ||
    relativePath.startsWith("https://")
  ) {
    return relativePath;
  }

  const baseURL = normalizeBaseUrl(resolveApiBaseURL());

  if (relativePath.startsWith("/files/")) {
    return baseURL ? `${baseURL}${relativePath}` : relativePath;
  }

  if (!baseURL) {
    return `/files/${relativePath}`;
  }

  return `${baseURL}/files/${relativePath}`;
}

export async function processVideoStream(url, callbacks) {
  try {
    const { response, url: resolvedUrl } = await openStreamWithFallback(
      "/process-video-stream",
      { url }
    );
    console.log("Fetching stream:", resolvedUrl);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    if (callbacks.onOpen) callbacks.onOpen();

    let done = false;
    while (!done) {
      const result = await reader.read();
      done = result.done;
      const value = result.value;

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            console.log("SSE message:", data);

            if (data.type === "connected") {
              if (callbacks.onConnected) callbacks.onConnected(data.task_id);
            } else if (data.type === "completed") {
              if (callbacks.onProgress) {
                callbacks.onProgress({
                  step: "completed",
                  status: "completed",
                  progress: 100,
                  message: data.message,
                });
              }
              if (callbacks.onComplete) callbacks.onComplete(data);
            } else if (data.type === "error") {
              if (callbacks.onError) callbacks.onError(data.error);
            } else if (data.step) {
              if (callbacks.onProgress) callbacks.onProgress(data);
            }
          } catch (e) {
            console.error("Failed to parse SSE message:", e);
          }
        }
      }
    }
  } catch (error) {
    console.error("Stream error:", error);
    if (callbacks.onError)
      callbacks.onError(error.message || "Connection error");
  }
}

export async function processBatchStream(urls, callbacks, concurrency = 3) {
  try {
    const { response, url } = await openStreamWithFallback(
      "/process-batch-stream",
      {
        urls,
        concurrency,
      }
    );
    console.log("Fetching batch stream:", url);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    if (callbacks.onOpen) callbacks.onOpen();

    let done = false;
    while (!done) {
      const result = await reader.read();
      done = result.done;
      const value = result.value;

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            console.log("Batch SSE message:", data);

            if (data.type === "batch_started") {
              if (callbacks.onBatchStarted) callbacks.onBatchStarted(data);
            } else if (data.type === "task_created") {
              if (callbacks.onTaskCreated) callbacks.onTaskCreated(data);
            } else if (data.type === "task_progress" || data.step) {
              if (callbacks.onTaskProgress) callbacks.onTaskProgress(data);
            } else if (data.type === "task_completed") {
              if (callbacks.onTaskCompleted) callbacks.onTaskCompleted(data);
            } else if (data.type === "task_failed") {
              if (callbacks.onTaskFailed) callbacks.onTaskFailed(data);
            } else if (data.type === "batch_completed") {
              if (callbacks.onBatchCompleted) callbacks.onBatchCompleted(data);
            } else if (data.type === "error" || data.type === "batch_error") {
              if (callbacks.onError) callbacks.onError(data.error);
            }
          } catch (e) {
            console.error("Failed to parse batch SSE message:", e);
          }
        }
      }
    }
  } catch (error) {
    console.error("Batch stream error:", error);
    if (callbacks.onError)
      callbacks.onError(error.message || "Connection error");
  }
}

export default {
  processVideo,
  processImage,
  processBatch,
  getFileUrl,
  processVideoStream,
  processBatchStream,
};
