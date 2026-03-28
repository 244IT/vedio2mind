# 配置说明文档

## 环境变量配置 (.env)

`.env` 文件是控制 Vedio2Mind 行为的核心配置文件。以下是所有可用配置项的详细说明。

### 🤖 大语言模型 (LLM) 配置

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `LLM_PROVIDER` | `deepseek` | LLM 提供商，目前支持 `deepseek`, `openai` 等兼容接口 |
| `LLM_API_KEY` | (必填) | 您的 API 密钥 |
| `LLM_BASE_URL` | `https://api.deepseek.com` | API 基础地址 |
| `LLM_MODEL` | `deepseek-chat` | 使用的具体模型名称 |
| `LLM_MAX_CHARS` | `50000` | 单次处理的最大字符数限制 |
| `LLM_TIMEOUT` | `60` | API 请求超时时间（秒） |

### 🎙️ 语音识别 (Whisper) 配置

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `WHISPER_DEVICE` | `auto` | 运行设备 (`cpu` 或 `cuda`)，`auto` 会自动检测 |
| `WHISPER_MODEL` | `base` | 模型大小: `tiny`, `base`, `small`, `medium`, `large-v2` |
| `WHISPER_COMPUTE_TYPE` | `int8` | 计算精度: `int8` (CPU推荐), `float16` (GPU推荐) |
| `WHISPER_CPU_THREADS` | `4` | CPU 计算时的线程数 |

### ⚙️ 系统运行配置

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `AUDIO_QUALITY` | `128` | 下载音频的比特率 (kbps) |
| `CONCURRENT_DOWNLOADS` | `4` | 同时下载的任务数 |
| `MAX_CONCURRENT_TASKS` | `3` | 系统允许的最大并发处理任务数 |
| `REUSE_BROWSER` | `true` | 是否复用浏览器实例（生成思维导图时） |
| `CORS_ORIGINS` | `*` | 允许跨域的源，生产环境建议设置为具体域名 |

---

## Docker Compose 配置

`docker-compose.yml` 定义了服务的编排方式。

### 端口映射
- **Frontend**: 宿主机 `80` -> 容器 `80`
- **Backend**: 宿主机 `8000` -> 容器 `8000`

如果您需要修改对外端口（例如 80 被占用），请修改 `docker-compose.yml`：

```yaml
services:
  frontend:
    ports:
      - "8080:80"  # 修改左侧的数字为您想要的端口
```

### 数据持久化 (Volumes)
系统使用 Docker Volume 和 Bind Mount 来持久化数据：

- `./output`: 存放生成的思维导图、音频和 Markdown 文件
- `./log`: 存放系统运行日志
- `whisper-cache`: 存放下载的 Whisper 模型文件（避免重启后重新下载）
