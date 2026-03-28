import axios from "axios"
import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  CreateAxiosDefaults,
  InternalAxiosRequestConfig,
} from "axios"

class Request {
  constructor(config?: CreateAxiosDefaults) {
    this.axiosInstance = axios.create(config)

    this.axiosInstance.interceptors.request.use(
      (axiosConfig: InternalAxiosRequestConfig) =>
        this.requestInterceptor(axiosConfig),
    )
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse<unknown, unknown>) =>
        this.responseSuccessInterceptor(response) as unknown as AxiosResponse,
      (error: unknown) => this.responseErrorInterceptor(error),
    )
  }

  private axiosInstance: AxiosInstance

  private async requestInterceptor(
    axiosConfig: InternalAxiosRequestConfig,
  ): Promise<InternalAxiosRequestConfig> {
    if (!axiosConfig.headers["Content-Type"]) {
      axiosConfig.headers["Content-Type"] = "application/json"
    }
    return axiosConfig
  }

  private async responseSuccessInterceptor(
    response: AxiosResponse<unknown, unknown>,
  ): Promise<unknown> {
    return Promise.resolve(response.data)
  }

  private async responseErrorInterceptor(error: unknown): Promise<never> {
    const errorObject = error as {
      response?: {data?: {message?: string; detail?: string}}
      message?: string
    }
    const errorMessage =
      errorObject?.response?.data?.message ||
      errorObject?.response?.data?.detail ||
      errorObject?.message ||
      "请求失败"
    return Promise.reject(new Error(errorMessage))
  }

  request<T = unknown, D = unknown>(config: AxiosRequestConfig<D>): Promise<T> {
    return this.axiosInstance(config)
  }

  get<T = unknown, D = unknown>(
    url: string,
    config?: AxiosRequestConfig<D>,
  ): Promise<T> {
    return this.axiosInstance.get(url, config)
  }

  post<T = unknown, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>,
  ): Promise<T> {
    return this.axiosInstance.post(url, data, config)
  }

  put<T = unknown, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>,
  ): Promise<T> {
    return this.axiosInstance.put(url, data, config)
  }

  delete<T = unknown, D = unknown>(
    url: string,
    config?: AxiosRequestConfig<D>,
  ): Promise<T> {
    return this.axiosInstance.delete(url, config)
  }
}

const request = new Request({
  timeout: 60 * 1000 * 5,
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
})

export default request
