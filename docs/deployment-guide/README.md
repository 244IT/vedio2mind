# Vedio2Mind 部署指南

本指南详细介绍了如何在 Linux 服务器（以 Alibaba Cloud Linux 3 为例）上部署 Vedio2Mind 视频转思维导图服务。

## 📋 目录

- [架构概览](#架构概览)
- [环境准备](#环境准备)
- [快速部署 (推荐)](#快速部署-推荐)
- [手动部署](#手动部署)
- [配置说明](#配置说明)
- [维护与更新](#维护与更新)
- [常见问题](#常见问题)

## 架构概览

Vedio2Mind 采用前后端分离架构，通过 Docker 容器化部署：

- **Frontend**: Vue 2 + Nginx (端口: 80)
- **Backend**: Python FastAPI (端口: 8000)
- **Orchestration**: Docker Compose 统一管理

## 环境准备

### 服务器要求

- **操作系统**: Alibaba Cloud Linux 3 / CentOS 7+ / Ubuntu 20.04+
- **CPU**: 2核心及以上
- **内存**: 4GB及以上 (推荐 8GB，用于运行 Whisper 模型)
- **磁盘**: 至少 20GB 可用空间

### 必要的端口开放 (安全组)

- **TCP 80**: 用于访问前端网页
- **TCP 8000**: 用于后端 API (可选，若不直接暴露后端可仅在内网访问)
- **TCP 22**: SSH 远程连接

## 快速部署 (推荐)

### 方案一：Docker 部署 (最简单)

我们提供了一键部署脚本，适合全新服务器环境。

1. **获取代码**
   - **推荐方式**: 使用 Git 克隆仓库。如果您的仓库是私有的，请先参考 [GIT_SSH_SETUP.md](GIT_SSH_SETUP.md) 配置 SSH 密钥。
     ```bash
     git clone git@github.com:your-username/vedio2mind.git
     ```
   - **替代方式**: 使用 IDE 插件或 SFTP 上传代码包。

2. **运行部署脚本**
   进入 `deploy` 目录并执行脚本：

   ```bash
   cd deploy
   chmod +x setup.sh
   ./setup.sh
   ```

   脚本会自动检测并安装 Docker、Docker Compose，并引导您完成配置。

### 方案二：传统部署 (无 Docker)

如果您遇到 Docker 网络问题，或者希望直接在系统上运行，请使用此方案。
👉 **[点击查看传统部署指南](TRADITIONAL_DEPLOY.md)**

## 手动部署 (Docker)

如果您希望完全控制部署过程，请按照以下步骤操作。

### 1. 安装 Docker 环境

(如果已安装可跳过)

```bash
# Alibaba Cloud Linux 3 / CentOS
sudo yum update -y
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo http://mirrors.aliyun.com/docker-ce/linux/centos/docker-ce.repo
sudo yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo systemctl start docker
sudo systemctl enable docker
```

### 2. 配置环境变量

复制示例配置文件：

```bash
cd deploy
cp .env.example .env
```

编辑 `.env` 文件 (详见 [配置说明文档](CONFIGURATION.md))：

```bash
vim .env
# 必须修改: LLM_API_KEY=您的API密钥
```

### 3. 启动服务

```bash
docker compose up -d --build
```

### 4. 验证部署

- **前端访问**: `http://您的服务器IP`
- **后端状态**: `docker compose ps`
- **查看日志**: `docker compose logs -f`

## 配置说明

详细的环境变量和系统配置请参考 [CONFIGURATION.md](CONFIGURATION.md)。

## 维护与更新

### 查看服务日志

```bash
# 查看所有日志
docker compose logs -f

# 仅查看后端日志
docker compose logs -f backend
```

### 更新代码并重新部署

```bash
# 1. 拉取最新代码
git pull

# 2. 重建并重启容器
cd deploy
docker compose up -d --build
```

### 停止服务

```bash
docker compose down
```

## 常见问题

遇到问题请先查阅 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。
