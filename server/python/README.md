# Bili2Mind MCP Server (Python)

这是一个基于 Model Context Protocol (MCP) 的 Bilibili 视频处理服务。它作为最早开发的 MCP 子项目，提供了完整的视频转思维导图功能。

## 目录结构

```
bili2mind/server/python/
├── src/                    # 源代码
│   ├── server/            # 服务器入口
│   │   ├── mcp_server.py  # MCP 服务器
│   │   └── api_server.py  # FastAPI 服务器
│   ├── workflow/          # 核心工作流
│   ├── downloader/        # 视频下载器
│   ├── transcriber/       # 音频转写器
│   ├── llm/               # LLM 总结器
│   ├── mindmap/           # 思维导图生成器
│   └── utils/             # 工具函数
├── tests/                  # 测试文件
├── docs/                   # 文档
│   ├── PERFORMANCE.md     # 性能优化指南
│   └── migration_report.md # 迁移报告
├── config/                 # 配置文件
│   └── api_test.http      # API 测试请求
├── docker/                 # Docker 配置
│   ├── Dockerfile
│   └── .dockerignore
├── scripts/                # 脚本文件
│   └── main.py            # MCP 服务器入口脚本
├── static/                 # 静态资源
├── output/                 # 处理结果输出
├── log/                    # 日志文件
├── requirements.txt        # Python 依赖
├── run.py                  # 快速运行脚本
└── .env                    # 环境变量
```

## 快速开始

### 1. 环境准备

确保已安装 Python 3.10+。

```bash
# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Linux/macOS
# venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt
playwright install chromium
```

### 2. 配置

复制 `.env.example` 到 `.env` 并填入你的 API Key：

```bash
cp .env.example .env
```

### 3. 运行服务

#### 方式 A: 运行 MCP 服务 (推荐)

```bash
# 通过模块运行
python -m src.server.mcp_server

# 或通过脚本运行
python scripts/main.py
```

#### 方式 B: 运行 FastAPI 服务

```bash
uvicorn src.server.api_server:app --reload
```

#### 方式 C: 运行完整流程测试

```bash
python run.py
```

## MCP 功能验证

使用 MCP CLI 工具连接测试：

```bash
mcp connect python -m src.server.mcp_server
```

或者使用 `mcp list-tools` 查看可用工具。
