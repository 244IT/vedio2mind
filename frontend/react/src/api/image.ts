import axios from "../request"

export interface ImageInfo {
  url: string
  width: number
  height: number
  format: string
}

export interface ImageProcessResult {
  status: string
  message: string
  data: {
    image_info: ImageInfo
    analysis: string
    tags: string[]
  }
}

export const processImage = (data: {url: string}) => {
  return axios<ImageProcessResult>("/api/process-image", {
    method: "POST",
    data,
  })
}
