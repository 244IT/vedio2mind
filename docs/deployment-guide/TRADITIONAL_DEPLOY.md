# Vedio2Mind 传统部署指南 (Non-Docker)

本文档适用于不希望或无法使用 Docker 的环境。我们将直接在 Linux 服务器上安装 Python、Node.js 和 Nginx 来运行服务。

## ✅ 适用场景
- 服务器配置较低（如 1核2G），运行 Docker 吃力。
- 网络环境受限，无法拉取 Docker 镜像。
- 您希望完全控制运行环境。

---

## 🚀 自动化部署 (强烈推荐)

我们提供了一键安装脚本，自动处理环境安装、代码编译和服务配置。

### 1. 准备工作
确保您已将代码上传到服务器，并进入项目目录。

### 2. 运行脚本
```bash
cd deploy
chmod +x deploy_native.sh
sudo ./deploy_native.sh
```

### 3. 后续操作
脚本执行完毕后，请检查 `server/python/.env` 文件，填入您的 API Key，然后重启后端服务：
```bash
sudo systemctl restart vedio2mind
```

---

## 🛠 手动部署步骤

如果您希望手动一步步操作，请参考以下流程。

### 1. 安装基础依赖
以 Alibaba Cloud Linux 3 / CentOS 8 为例：

```bash
# 更新系统
sudo yum update -y

# 安装 Python 3.9 及开发工具
sudo yum install -y git wget curl gcc gcc-c++ make openssl-devel bzip2-devel libffi-devel zlib-devel nginx python39 python39-devel

# 安装 FFmpeg (静态编译版，最稳定)
wget https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
tar xvf ffmpeg-release-amd64-static.tar.xz
sudo cp ffmpeg-*-amd64-static/ffmpeg /usr/local/bin/
sudo cp ffmpeg-*-amd64-static/ffprobe /usr/local/bin/
```

### 2. 部署后端 (Python FastAPI)

```bash
cd server/python

# 创建虚拟环境
python3.9 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
pip install uvicorn

# 安装 Playwright 浏览器
playwright install chromium
playwright install-deps chromium

# 配置环境变量
cp .env.example .env
vim .env  # 填入 API Key

# 启动服务 (测试)
uvicorn src.server.api_server:app --host 0.0.0.0 --port 8000
```

### 3. 部署前端 (Vue 2)

```bash
# 安装 Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

cd frontend/vue2

# 安装依赖并构建
npm install
npm run build

# 构建完成后，会在当前目录生成 dist 文件夹
pwd  # 记下这个路径，例如 /root/vedio2mind/frontend/vue2/dist
```

### 4. 配置 Nginx 反向代理

编辑 Nginx 配置文件 `/etc/nginx/conf.d/vedio2mind.conf`：

```nginx
server {
    listen 80;
    server_name _;

    # 前端静态文件 (修改为您实际的 dist 路径)
    location / {
        root /root/vedio2mind/frontend/vue2/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 代理
    location /api {
        proxy_pass http://127.0.0.1:8000/api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /files {
        proxy_pass http://127.0.0.1:8000/files;
        proxy_set_header Host $host;
    }
}
```

### 5. 启动服务

```bash
# 启动 Nginx
sudo systemctl enable nginx
sudo systemctl restart nginx

# 后端建议配置为 Systemd 服务 (参考 deploy_native.sh 中的写法)
```

## 📝 常用维护命令

- **重启后端**: `sudo systemctl restart vedio2mind`
- **查看后端日志**: `sudo journalctl -u vedio2mind -f`
- **重启 Nginx**: `sudo systemctl restart nginx`
