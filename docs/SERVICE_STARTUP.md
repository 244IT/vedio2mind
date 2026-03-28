# Vedio2Mind 服务启动指南

本文档介绍如何在项目根目录 (`d:\study\ai\Trae\vedio2mind\`) 下启动各个服务。

> **注意**：所有命令默认在 Git Bash 或 PowerShell 中执行。

## 1. 🚀 快速一键启动 (开发环境)

**推荐方式**：我们提供了一个 `run.sh` 脚本（如果尚未创建，请手动执行后续步骤），用于快速启动前后端开发服务。

_(暂无一键开发启动脚本，建议分别启动)_

## 2. 🐍 后端服务 (Python / FastAPI)

后端代码位于 `server/python` 目录。

### 首次运行准备

```bash
# 1. 进入后端目录
cd server/python

# 2. 创建虚拟环境 (仅需一次)
python -m venv venv

# 3. 激活虚拟环境
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Windows (Git Bash) / Linux / macOS:
source venv/bin/activate

# 4. 安装依赖
pip install -r requirements.txt
```

### 启动开发服务器

确保已激活虚拟环境：

```bash
# 在 server/python 目录下执行
uvicorn src.server.api_server:app --reload --host 0.0.0.0 --port 8000
```

- **API 文档**: `http://localhost:8000/docs`
- **健康检查**: `http://localhost:8000/api/health`

## 3. 🎨 前端服务 (Vue 2)

前端代码位于 `frontend/vue2` 目录。

### 首次运行准备

```bash
# 1. 进入前端目录
cd frontend/vue2

# 2. 安装依赖
npm install
```

### 启动开发服务器

```bash
# 启动热重载开发服务
npm run serve
```

- **访问地址**: `http://localhost:8080` (默认)
- **API 代理**: 默认代理到 `http://localhost:8000` (配置在 `vue.config.js`)

### 构建生产代码

```bash
npm run build
# 构建产物位于 dist/ 目录
```

## 4. 🛠️ 运维与部署脚本 (Linux 服务器环境)

在生产服务器上部署时，请使用 `deploy/` 目录下的脚本。

### 一键更新与重启 (推荐)

此脚本会自动拉取 Git 代码、安装依赖、构建前端并重启后端服务。

```bash
# 确保脚本有执行权限
chmod +x deploy/update.sh

# 在项目根目录下执行
./deploy/update.sh           # 更新全部
./deploy/update.sh backend   # 仅更新后端
./deploy/update.sh frontend  # 仅更新前端
```

### 手动诊断与修复

如果服务出现异常，可以使用诊断脚本：

```bash
chmod +x deploy/diagnose_and_fix.sh
sudo ./deploy/diagnose_and_fix.sh
```

### 查看服务日志 (Systemd)

```bash
# 查看后端实时日志
sudo journalctl -u vedio2mind -f -n 100

# 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/error.log
```
