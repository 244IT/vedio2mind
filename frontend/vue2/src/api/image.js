import request from "./request"

export const processImage = (url) => {
  return request.post("/process-image", {url})
}
