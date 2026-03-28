# 性能优化指南

本文档说明如何配置和优化 Bili2Mind 项目的性能。

## 配置选项

### 1. Whisper 转写配置

| 环境变量               | 默认值            | 说明                                                                    |
| ---------------------- | ----------------- | ----------------------------------------------------------------------- |
| `WHISPER_DEVICE`       | `auto`            | 运行设备：`auto`（自动检测）、`cuda`（GPU）、`cpu`                      |
| `WHISPER_MODEL`        | `distil-small.en` | 模型大小：`tiny`、`base`、`small`、`distil-small.en`、`distil-large-v3` |
| `WHISPER_COMPUTE_TYPE` | `int8`            | 计算类型：`int8`（CPU）、`float16`（GPU）                               |
| `WHISPER_CPU_THREADS`  | `auto`            | CPU 线程数（自动设置为 CPU 核心数的一半）                               |
| `WHISPER_BEAM_SIZE`    | `1`               | Beam 大小：`1`（最快，贪婪解码）、`5`（更精确）                         |
| `WHISPER_USE_VAD`      | `true`            | 启用语音活动检测（跳过静音片段）                                        |

**性能对比**（10分钟音频）：

- `tiny` (CPU): ~2-3 分钟
- `base` (CPU): ~5-7 分钟
- `distil-small.en` (CPU): ~3-4 分钟 ⭐ 推荐
- `distil-large-v3` (CPU): ~8-10 分钟
- `distil-small.en` (CUDA): ~30-60 秒 ⭐⭐ 最快（有 GPU 时）

**推荐配置**：

```bash
# 有 NVIDIA GPU
WHISPER_DEVICE=cuda
WHISPER_MODEL=distil-small.en
WHISPER_COMPUTE_TYPE=float16

# 无 GPU
WHISPER_DEVICE=cpu
WHISPER_MODEL=distil-small.en
WHISPER_COMPUTE_TYPE=int8
```

### 2. 音频下载配置

| 环境变量               | 默认值 | 说明                                        |
| ---------------------- | ------ | ------------------------------------------- |
| `AUDIO_QUALITY`        | `128`  | 音频质量（kbps）：`64`、`128`、`192`、`320` |
| `CONCURRENT_DOWNLOADS` | `4`    | 并发下载片段数：`2`、`4`、`8`               |
| `AUDIO_FORMAT`         | `mp3`  | 音频格式：`mp3`、`m4a`                      |

**性能对比**（10分钟视频）：

- 320kbps: ~30-40 秒
- 192kbps: ~20-30 秒
- 128kbps: ~15-20 秒 ⭐ 推荐
- 64kbps: ~10-15 秒

**推荐配置**：

```bash
AUDIO_QUALITY=128
CONCURRENT_DOWNLOADS=4
AUDIO_FORMAT=mp3
```

### 3. LLM 总结配置

| 环境变量          | 默认值          | 说明                                                    |
| ----------------- | --------------- | ------------------------------------------------------- |
| `LLM_PROVIDER`    | `deepseek`      | LLM 提供商：`deepseek`、`ollama`、`openai`、`anthropic` |
| `LLM_MODEL`       | `deepseek-chat` | 模型名称                                                |
| `LLM_MAX_CHARS`   | `50000`         | 最大输入字符数（减少可加快处理）                        |
| `LLM_TIMEOUT`     | `60`            | 请求超时时间（秒）                                      |
| `LLM_MAX_RETRIES` | `3`             | 最大重试次数                                            |
| `LLM_RETRY_DELAY` | `2`             | 重试间隔（秒，递增）                                    |

**推荐模型**（按速度排序）：

1. `deepseek-chat` - DeepSeek V3（推荐，快速且便宜）
2. `gpt-4o-mini` - OpenAI（快速）
3. `llama3:8b` - Ollama 本地（无网络延迟）
4. `claude-3-haiku` - Anthropic（快速）

### 4. 性能配置

| 环境变量          | 默认值  | 说明                       |
| ----------------- | ------- | -------------------------- |
| `REUSE_BROWSER`   | `true`  | 复用 Playwright 浏览器实例 |
| `BROWSER_TIMEOUT` | `10000` | 浏览器超时时间（毫秒）     |

**推荐配置**：

```bash
REUSE_BROWSER=true
BROWSER_TIMEOUT=10000
```

## 完整配置示例

### 高性能配置（有 GPU）

```bash
# Whisper - GPU 加速
WHISPER_DEVICE=cuda
WHISPER_MODEL=distil-small.en
WHISPER_COMPUTE_TYPE=float16
WHISPER_BEAM_SIZE=1
WHISPER_USE_VAD=true

# 下载 - 快速
AUDIO_QUALITY=128
CONCURRENT_DOWNLOADS=4
AUDIO_FORMAT=mp3

# LLM - 快速
LLM_PROVIDER=deepseek
LLM_MODEL=deepseek-chat

# 性能
REUSE_BROWSER=true
BROWSER_TIMEOUT=10000
```

### 平衡配置（无 GPU）

```bash
# Whisper - CPU 优化
WHISPER_DEVICE=cpu
WHISPER_MODEL=distil-small.en
WHISPER_COMPUTE_TYPE=int8
WHISPER_BEAM_SIZE=1
WHISPER_USE_VAD=true

# 下载 - 平衡
AUDIO_QUALITY=128
CONCURRENT_DOWNLOADS=4
AUDIO_FORMAT=mp3

# LLM - 快速
LLM_PROVIDER=deepseek
LLM_MODEL=deepseek-chat

# 性能
REUSE_BROWSER=true
BROWSER_TIMEOUT=10000
```

### 极速配置（牺牲质量）

```bash
# Whisper - 最快
WHISPER_DEVICE=cpu
WHISPER_MODEL=tiny
WHISPER_COMPUTE_TYPE=int8
WHISPER_BEAM_SIZE=1
WHISPER_USE_VAD=true

# 下载 - 最快
AUDIO_QUALITY=64
CONCURRENT_DOWNLOADS=8
AUDIO_FORMAT=mp3

# LLM - 最快
LLM_PROVIDER=deepseek
LLM_MODEL=deepseek-chat

# 性能
REUSE_BROWSER=true
BROWSER_TIMEOUT=5000
```

## 性能监控

系统会自动记录每个步骤的耗时：

```
Step 1: Download Audio - 15.2s
Step 2: Transcribe Audio - 180.5s
Step 3: Summarize Text - 8.3s
Step 4: Generate Mindmap - 3.1s
Total: 207.1s
```

## 优化效果

| 配置             | 预计总耗时（10分钟视频） |
| ---------------- | ------------------------ |
| 原始配置         | ~5-8 分钟                |
| 优化后（无 GPU） | ~3-4 分钟 ⬇️ 40%         |
| 优化后（有 GPU） | ~1-1.5 分钟 ⬇️ 75%       |

## 故障排除

### GPU 不可用

如果 `WHISPER_DEVICE=cuda` 不工作：

1. 确认已安装 CUDA：`nvidia-smi`
2. 确认已安装 PyTorch CUDA 版本：`pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118`
3. 改为 `WHISPER_DEVICE=cpu`

### 浏览器启动失败

如果 Playwright 浏览器启动失败：

1. 安装浏览器：`playwright install chromium`
2. 或使用系统浏览器：设置 `REUSE_BROWSER=false`

### 内存不足

如果出现内存不足：

1. 降低 `WHISPER_MODEL` 为 `tiny` 或 `base`
2. 降低 `CONCURRENT_DOWNLOADS` 为 `2`
3. 关闭 `REUSE_BROWSER=false`
