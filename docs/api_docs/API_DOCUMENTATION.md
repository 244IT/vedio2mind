# Bili2Mind API 接口文档

## 概述

Bili2Mind API 是一个将B站视频转换为思维导图的后端服务接口。该服务能够自动下载视频音频、进行语音转写、生成内容摘要，并最终生成可视化的思维导图。

### 基础信息

| 项目         | 说明                               |
| ------------ | ---------------------------------- |
| **服务名称** | Bili2Mind API                      |
| **版本**     | 1.0.0                              |
| **基础URL**  | `http://localhost:8000` (开发环境) |
| **协议**     | HTTP/HTTPS                         |
| **数据格式** | JSON                               |
| **字符编码** | UTF-8                              |

### 功能特性

- 视频音频下载与处理
- 智能语音转写（基于Whisper模型）
- LLM驱动的内容摘要生成
- 自动生成思维导图PNG图片
- 支持幂等操作，避免重复处理
- 静态文件服务

---

## 接口列表

| 接口名称     | 方法 | 路径                 | 描述                      |
| ------------ | ---- | -------------------- | ------------------------- |
| 处理视频     | POST | `/api/process-video` | 处理B站视频，生成思维导图 |
| 处理图片     | POST | `/api/process-image` | 处理图片（模拟功能）      |
| 获取静态文件 | GET  | `/files/{path}`      | 获取生成的文件            |

---

## 接口详情

### 1. 处理视频

处理B站视频，执行完整的转换流程。

#### 基本信息

| 项目             | 说明                 |
| ---------------- | -------------------- |
| **URL**          | `/api/process-video` |
| **Method**       | `POST`               |
| **Content-Type** | `application/json`   |

#### 请求参数

##### 请求体 (Body)

| 参数名 | 类型   | 必填 | 说明                            |
| ------ | ------ | ---- | ------------------------------- |
| url    | string | 是   | B站视频URL，支持标准URL和短链接 |

##### 支持的URL格式

```
# 标准URL
https://www.bilibili.com/video/BV1xx411c7mD

# 短链接
https://b23.tv/xxxxxx
```

#### 请求示例

```bash
curl -X POST "http://localhost:8000/api/process-video" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.bilibili.com/video/BV1xx411c7mD"
  }'
```

```javascript
// JavaScript (fetch)
fetch("http://localhost:8000/api/process-video", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    url: "https://www.bilibili.com/video/BV1xx411c7mD",
  }),
})
  .then((response) => response.json())
  .then((data) => console.log(data))
```

```python
# Python (requests)
import requests

response = requests.post(
    'http://localhost:8000/api/process-video',
    json={'url': 'https://www.bilibili.com/video/BV1xx411c7mD'}
)
print(response.json())
```

#### 响应数据

##### 成功响应 (200 OK)

| 字段名                | 类型   | 说明                                                           |
| --------------------- | ------ | -------------------------------------------------------------- |
| status                | string | 处理状态：`success`（新处理成功）、`skipped_all`（已存在跳过） |
| message               | string | 处理结果消息                                                   |
| data                  | object | 响应数据对象                                                   |
| data.files            | object | 生成的文件URL映射                                              |
| data.files.audio      | string | 音频文件URL                                                    |
| data.files.transcript | string | 转写文本URL                                                    |
| data.files.summary    | string | 内容摘要URL                                                    |
| data.files.mindmap    | string | 思维导图URL                                                    |
| data.final_path       | string | 最终生成的思维导图URL                                          |

##### 响应示例

**新视频处理成功：**

```json
{
  "status": "success",
  "message": "处理完成啦！🎉",
  "data": {
    "files": {
      "audio": "/files/视频标题/01_audio_20260228143000.mp3",
      "transcript": "/files/视频标题/02_transcript_20260228143000.md",
      "summary": "/files/视频标题/03_summary_20260228143000.md",
      "mindmap": "/files/视频标题/04_mindmap_20260228143000.png"
    },
    "final_path": "/files/视频标题/04_mindmap_20260228143000.png"
  }
}
```

**视频已存在（跳过处理）：**

```json
{
  "status": "skipped_all",
  "message": "处理完成啦！🎉",
  "data": {
    "files": {
      "audio": "/files/视频标题/01_audio_20260228143000.mp3",
      "transcript": "/files/视频标题/02_transcript_20260228143000.md",
      "summary": "/files/视频标题/03_summary_20260228143000.md",
      "mindmap": "/files/视频标题/04_mindmap_20260228143000.png"
    },
    "final_path": "/files/视频标题/04_mindmap_20260228143000.png"
  }
}
```

#### 错误响应

| HTTP状态码 | 错误类型              | 说明                          |
| ---------- | --------------------- | ----------------------------- |
| 400        | Bad Request           | 请求参数错误，如URL格式不正确 |
| 500        | Internal Server Error | 服务器内部错误                |

##### 错误响应格式

```json
{
  "detail": "错误详细信息"
}
```

##### 常见错误示例

**无效URL：**

```json
{
  "detail": "Invalid video URL"
}
```

**下载失败：**

```json
{
  "detail": "Failed to download video: Video not found"
}
```

**转写失败：**

```json
{
  "detail": "Transcription failed: Audio file corrupted"
}
```

**LLM处理失败：**

```json
{
  "detail": "LLM summarization failed: API key invalid"
}
```

---

### 2. 处理图片

处理图片并返回分析结果（当前为模拟功能）。

#### 基本信息

| 项目             | 说明                 |
| ---------------- | -------------------- |
| **URL**          | `/api/process-image` |
| **Method**       | `POST`               |
| **Content-Type** | `application/json`   |

#### 请求参数

##### 请求体 (Body)

| 参数名 | 类型   | 必填 | 说明        |
| ------ | ------ | ---- | ----------- |
| url    | string | 是   | 图片URL地址 |

#### 请求示例

```bash
curl -X POST "http://localhost:8000/api/process-image" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/image.jpg"
  }'
```

#### 响应数据

##### 成功响应 (200 OK)

| 字段名                 | 类型          | 说明                |
| ---------------------- | ------------- | ------------------- |
| status                 | string        | 处理状态：`success` |
| message                | string        | 处理结果消息        |
| data                   | object        | 响应数据对象        |
| data.image_info        | object        | 图片基本信息        |
| data.image_info.url    | string        | 原始图片URL         |
| data.image_info.width  | integer       | 图片宽度（像素）    |
| data.image_info.height | integer       | 图片高度（像素）    |
| data.image_info.format | string        | 图片格式            |
| data.analysis          | string        | 图片分析结果        |
| data.tags              | array[string] | 图片标签列表        |

##### 响应示例

```json
{
  "status": "success",
  "message": "图片处理完成啦！🎉",
  "data": {
    "image_info": {
      "url": "https://example.com/image.jpg",
      "width": 1920,
      "height": 1080,
      "format": "JPEG"
    },
    "analysis": "这是一张非常棒的图片！(这是后端返回的模拟数据)",
    "tags": ["AI", "Image", "Test", "Bili2Mind"]
  }
}
```

---

### 3. 获取静态文件

获取处理过程中生成的静态文件。

#### 基本信息

| 项目       | 说明            |
| ---------- | --------------- |
| **URL**    | `/files/{path}` |
| **Method** | `GET`           |

#### 路径参数

| 参数名 | 类型   | 必填 | 说明         |
| ------ | ------ | ---- | ------------ |
| path   | string | 是   | 文件相对路径 |

#### 支持的文件类型

| 文件类型 | 扩展名 | Content-Type  |
| -------- | ------ | ------------- |
| 音频文件 | .mp3   | audio/mpeg    |
| 转写文本 | .md    | text/markdown |
| 内容摘要 | .md    | text/markdown |
| 思维导图 | .png   | image/png     |

#### 请求示例

```bash
# 获取音频文件
curl "http://localhost:8000/files/视频标题/01_audio_20260228143000.mp3" -o audio.mp3

# 获取转写文本
curl "http://localhost:8000/files/视频标题/02_transcript_20260228143000.md"

# 获取思维导图
curl "http://localhost:8000/files/视频标题/04_mindmap_20260228143000.png" -o mindmap.png
```

#### 响应

| HTTP状态码 | 说明         |
| ---------- | ------------ |
| 200        | 文件返回成功 |
| 404        | 文件不存在   |

---

## 处理流程说明

### 视频处理流程

```
┌─────────────────────────────────────────────────────────────┐
│                     视频处理流程                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. 接收视频URL                                              │
│     ↓                                                       │
│  2. 检查是否已处理（幂等性检查）                               │
│     ├── 已存在 → 重命名文件并返回结果                         │
│     └── 不存在 → 继续处理                                    │
│     ↓                                                       │
│  3. 下载音频 (yt-dlp)                                        │
│     ↓                                                       │
│  4. 语音转写 (Whisper base模型)                              │
│     ↓                                                       │
│  5. 内容摘要 (LLM)                                           │
│     ↓                                                       │
│  6. 生成思维导图 (Markmap + Playwright)                      │
│     ↓                                                       │
│  7. 返回结果                                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 文件命名规则

生成的文件按以下规则命名：

| 序号 | 文件类型 | 命名格式                       | 示例                              |
| ---- | -------- | ------------------------------ | --------------------------------- |
| 01   | 音频文件 | `01_audio_{timestamp}.mp3`     | `01_audio_20260228143000.mp3`     |
| 02   | 转写文本 | `02_transcript_{timestamp}.md` | `02_transcript_20260228143000.md` |
| 03   | 内容摘要 | `03_summary_{timestamp}.md`    | `03_summary_20260228143000.md`    |
| 04   | 思维导图 | `04_mindmap_{timestamp}.png`   | `04_mindmap_20260228143000.png`   |

**时间戳格式**：`YYYYMMDDHHmmss`（年月日时分秒）

---

## 错误码说明

| 错误码 | 说明           | 可能原因                          |
| ------ | -------------- | --------------------------------- |
| 400    | 请求参数错误   | URL格式不正确、缺少必填参数       |
| 404    | 资源不存在     | 请求的文件不存在                  |
| 500    | 服务器内部错误 | 下载失败、转写失败、LLM调用失败等 |

---

## CORS 配置

API已配置CORS，支持跨域访问：

- **允许来源**：`*`（所有来源）
- **允许方法**：所有HTTP方法
- **允许头部**：所有请求头
- **允许凭证**：是

---

## 环境配置

### 必需的环境变量

| 变量名       | 说明           | 默认值                   |
| ------------ | -------------- | ------------------------ |
| LLM_PROVIDER | LLM提供商      | deepseek                 |
| LLM_API_KEY  | LLM API密钥    | -                        |
| LLM_BASE_URL | LLM API基础URL | https://api.deepseek.com |
| LLM_MODEL    | LLM模型名称    | deepseek-chat            |

### 可选的环境变量

| 变量名            | 说明                        |
| ----------------- | --------------------------- |
| DEEPSEEK_API_KEY  | DeepSeek API密钥（备用）    |
| DEEPSEEK_BASE_URL | DeepSeek API基础URL（备用） |

---

## 使用建议

### 性能优化建议

1. **幂等性利用**：相同视频重复请求会跳过处理，直接返回已有结果
2. **异步处理**：视频处理耗时较长，建议前端实现进度提示
3. **文件缓存**：生成的文件可本地缓存，减少重复请求

### 最佳实践

1. 处理前先检查视频是否已存在
2. 使用相对URL访问静态文件
3. 实现错误重试机制
4. 监控处理时间，设置合理的超时时间

---

## 更新日志

### v1.0.0 (2026-02-28)

- 初始版本发布
- 支持B站视频处理
- 支持语音转写和内容摘要
- 支持思维导图生成
- 支持静态文件服务

---

## 联系方式

如有问题或建议，请联系开发团队。
