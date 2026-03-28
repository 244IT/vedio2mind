import axios from "axios";

const configuredBaseURL = process.env.VUE_APP_API_URL || "";
const localGatewayBase = "/api";
const forceRemoteApi =
  String(process.env.VUE_APP_FORCE_REMOTE_API || "").toLowerCase() === "true";

const resolveBaseURL = () => {
  if (forceRemoteApi && configuredBaseURL) {
    return configuredBaseURL;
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

  if (configuredBaseURL) {
    return configuredBaseURL;
  }

  return localGatewayBase;
};

const baseURL = resolveBaseURL();

const request = axios.create({
  baseURL,
  timeout: 60 * 1000 * 10,
  headers: {
    "Content-Type": "application/json",
  },
});

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      error?.message ||
      "请求失败";
    return Promise.reject(new Error(message));
  }
);

export default request;
