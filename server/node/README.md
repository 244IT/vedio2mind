# Vedio2Mind (Node.js Version)

这是一个基于 Node.js + TypeScript + Express 重构的 Bili2Mind 项目。它提供了视频下载、音频转录、AI 摘要生成和思维导图生成的完整流程。

## 目录结构

- `src/`: 源代码
  - `config/`: 配置管理
  - `services/`: 核心业务逻辑 (Downloader, Transcriber, Summarizer, Mindmap, Pipeline)
  - `routes/`: Express 路由
  - `utils/`: 工具函数 (Logger, Constants)
  - `types/`: 类型定义
  - `cli.ts`: 命令行入口
  - `server.ts`: Express 服务器入口
  - `index.ts`: 主程序入口
- `tests/`: Jest 测试用例
- `static/`: 静态资源 (Mindmap JS 库)
- `dist/`: 编译后的 JavaScript 代码

## 快速开始

### 1. 安装依赖

```bash
cd vedio2mind
npm install
```

### 2. 配置环境变量

复制 `.env` 文件到 `vedio2mind` 目录并配置：

```
LLM_PROVIDER=openai
LLM_API_KEY=your_api_key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-3.5-turbo
PORT=8000
```

### 3. 运行开发服务器

```bash
npm run dev
```

### 4. 构建与生产运行

```bash
npm run build
npm start
```

### 5. 命令行使用 (CLI)

```bash
# 开发模式
npm run dev -- https://www.bilibili.com/video/BV...

# 生产模式
npm run cli https://www.bilibili.com/video/BV...
```

### 6. 运行测试

```bash
npm test
```

## 功能特性与重构说明

本项目是对原 Python 版本的完全重构，实现了 100% 的功能对等性：

1.  **视频下载**: 使用 `yt-dlp-exec` 替代 Python `yt-dlp`，支持 Bilibili 等多平台。
2.  **音频转写**: 使用 OpenAI Whisper API 替代本地 `faster-whisper`，提供更稳定的服务（可通过配置切换模型）。支持繁体转简体。
3.  **AI 摘要**: 使用 OpenAI API 生成结构化 Markdown 摘要。
4.  **思维导图**: 使用 Playwright + Markmap 生成高清 PNG 思维导图。
5.  **API 服务**: 提供与原 FastAPI 完全一致的 RESTful 接口 (`/api/process-video`)。

## 技术栈

- **Runtime**: Node.js
- **Language**: TypeScript
- **Web Framework**: Express
- **AI/LLM**: OpenAI SDK
- **Browser Automation**: Playwright
- **Testing**: Jest
- **Logging**: Winston
