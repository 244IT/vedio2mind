#!/bin/bash

# Vedio2Mind 传统部署脚本 (Native Deployment)
# 适用于 Alibaba Cloud Linux 3 / CentOS 8+ / Ubuntu 20.04+
# 功能：自动安装环境、构建前端、启动后端、配置 Nginx

set -e
export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== 开始 Vedio2Mind 传统部署 ===${NC}"

# 1. 检查并安装基础工具
echo -e "${GREEN}[1/6] 安装基础工具...${NC}"

install_python() {
    if command -v yum &> /dev/null; then
        sudo yum update -y
        # 尝试安装 python3 和开发包 (Alibaba Cloud Linux 3 / CentOS 8)
        sudo yum install -y git wget curl gcc gcc-c++ make openssl-devel bzip2-devel libffi-devel zlib-devel nginx rsync

        # 尝试安装具体的 Python 版本，如果失败则回退到 python3
        if sudo yum install -y python3.11 python3.11-devel; then
            PYTHON_CMD="python3.11"
        elif sudo yum install -y python3.9 python3.9-devel; then
            PYTHON_CMD="python3.9"
        elif sudo yum install -y python3 python3-devel; then
            PYTHON_CMD="python3"
        else
            echo -e "${RED}无法安装 Python 3，请手动安装。${NC}"
            exit 1
        fi
    elif command -v apt &> /dev/null; then
        sudo apt update
        sudo apt install -y git wget curl build-essential libssl-dev zlib1g-dev libbz2-dev libreadline-dev libsqlite3-dev nginx python3 python3-venv python3-dev
        PYTHON_CMD="python3"
    else
        echo -e "${RED}不支持的操作系统，请手动安装依赖。${NC}"
        exit 1
    fi
    echo -e "${GREEN}使用 Python 命令: $PYTHON_CMD${NC}"
}

install_python

# 2. 安装 Node.js (用于前端构建)
echo -e "${GREEN}[2/6] 安装 Node.js 18...${NC}"
if ! command -v node &> /dev/null; then
    curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
    sudo yum install -y nodejs || sudo apt install -y nodejs
fi
node -v
npm -v

# 3. 安装 FFmpeg (静态构建，最稳)
echo -e "${GREEN}[3/6] 安装 FFmpeg...${NC}"

install_ffmpeg() {
    if command -v ffmpeg &> /dev/null; then
        echo "FFmpeg 已安装，跳过。"
        return 0
    fi

    # 尝试 yum 安装 (如果用户配置了源)
    if sudo yum install -y ffmpeg; then
        echo "通过 yum 安装 FFmpeg 成功。"
        return 0
    fi

    echo "尝试手动下载安装 FFmpeg..."
    CACHE_DIR="${HOME}/.cache/vedio2mind"
    ARCHIVE_PATH="${CACHE_DIR}/ffmpeg-release-amd64-static.tar.xz"
    mkdir -p "$CACHE_DIR"

    # 下载
    if [ -s "$ARCHIVE_PATH" ]; then
        echo "检测到缓存文件：$ARCHIVE_PATH，跳过下载。"
    else
        echo "未发现缓存文件，开始下载（支持断点续传）..."
        if ! wget -c -O "$ARCHIVE_PATH" https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz; then
            echo -e "${RED}FFmpeg 下载失败，请检查网络或手动安装。${NC}"
            return 1
        fi
    fi

    # 解压
    WORKDIR="$(mktemp -d)"
    if ! tar xvf "$ARCHIVE_PATH" -C "$WORKDIR"; then
        echo -e "${RED}FFmpeg 解压失败。${NC}"
        rm -rf "$WORKDIR"
        return 1
    fi

    # 查找解压目录
    FFMPEG_DIR=$(find "$WORKDIR" -maxdepth 1 -type d -name "ffmpeg-*-amd64-static" | head -n 1)
    if [ -z "$FFMPEG_DIR" ]; then
        echo -e "${RED}找不到解压后的 FFmpeg 目录。${NC}"
        rm -rf "$WORKDIR"
        return 1
    fi

    # 安装到 /usr/bin (确保在 PATH 中)
    sudo cp "$FFMPEG_DIR/ffmpeg" /usr/bin/
    sudo cp "$FFMPEG_DIR/ffprobe" /usr/bin/
    sudo chmod +x /usr/bin/ffmpeg
    sudo chmod +x /usr/bin/ffprobe

    # 清理临时目录（保留缓存压缩包，避免重复下载）
    rm -rf "$WORKDIR"

    # 验证
    if command -v ffmpeg &> /dev/null; then
        echo "FFmpeg 安装成功！"
    else
        echo -e "${RED}FFmpeg 安装似乎失败，请手动检查。${NC}"
        return 1
    fi
}

install_ffmpeg || exit 1
FFMPEG_BIN="$(command -v ffmpeg || true)"
if [ -z "$FFMPEG_BIN" ]; then
    if [ -x "/usr/bin/ffmpeg" ]; then
        FFMPEG_BIN="/usr/bin/ffmpeg"
    elif [ -x "/usr/local/bin/ffmpeg" ]; then
        FFMPEG_BIN="/usr/local/bin/ffmpeg"
    fi
fi

if [ -z "$FFMPEG_BIN" ]; then
    echo -e "${RED}FFmpeg 仍未找到：请执行 'ls -l /usr/bin/ffmpeg /usr/local/bin/ffmpeg' 排查。${NC}"
    exit 1
fi

echo -e "${GREEN}FFmpeg 路径: $FFMPEG_BIN${NC}"
"$FFMPEG_BIN" -version

# 4. 后端部署 (Python)
echo -e "${GREEN}[4/6] 部署后端服务...${NC}"
cd ../server/python

# 创建虚拟环境
if [ ! -d "venv" ]; then
    $PYTHON_CMD -m venv venv || python3 -m venv venv
fi
source venv/bin/activate

# 安装依赖
pip install --upgrade pip
pip install -r requirements.txt
pip install uvicorn

# 安装 Playwright 浏览器
echo -e "${GREEN}安装 Playwright 浏览器...${NC}"
playwright install chromium
# 手动安装 Chromium 依赖 (适配 Alibaba Cloud Linux 3 / CentOS 8)
echo -e "${GREEN}安装 Chromium 系统依赖...${NC}"
sudo yum install -y libXcomposite libXcursor libXdamage libXext libXi libXtst cups-libs libXScrnSaver libXrandr alsa-lib pango atk at-spi2-atk gtk3 -y || true

# 创建 .env (如果不存在)
if [ ! -f ".env" ]; then
    cp ../../deploy/.env .env 2>/dev/null || cp .env.example .env
    echo -e "${RED}请编辑 server/python/.env 文件配置您的 API Key！${NC}"
fi

# 创建 Systemd 服务
echo -e "${GREEN}配置 Systemd 服务...${NC}"
SERVICE_FILE="/etc/systemd/system/vedio2mind.service"
CURRENT_DIR=$(pwd)
USER_NAME=$(whoami)

sudo tee $SERVICE_FILE <<EOF
[Unit]
Description=Vedio2Mind Backend Service
After=network.target

[Service]
User=$USER_NAME
WorkingDirectory=$CURRENT_DIR
Environment="PATH=$CURRENT_DIR/venv/bin:/usr/local/bin:/usr/bin:/bin"
ExecStart=$CURRENT_DIR/venv/bin/uvicorn src.server.api_server:app --host 0.0.0.0 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable vedio2mind
sudo systemctl restart vedio2mind

# 5. 前端部署 (Vue + Nginx)
echo -e "${GREEN}[5/6] 部署前端...${NC}"
cd ../../frontend/vue2

# 安装依赖并构建
npm install
npm run build

echo -e "${GREEN}配置 Nginx...${NC}"
NGINX_CONF="/etc/nginx/conf.d/vedio2mind.conf"
if [ ! -d "/etc/nginx/conf.d" ]; then
    sudo mkdir -p /etc/nginx/conf.d
fi
FRONTEND_DIR="/var/www/vedio2mind"
sudo mkdir -p "$FRONTEND_DIR"
if command -v rsync >/dev/null 2>&1; then
    sudo rsync -a --delete "$(pwd)/dist/" "$FRONTEND_DIR/"
else
    sudo rm -rf "$FRONTEND_DIR"/*
    sudo cp -a "$(pwd)/dist/." "$FRONTEND_DIR/"
fi
sudo chown -R nginx:nginx "$FRONTEND_DIR"
sudo chmod -R 755 "$FRONTEND_DIR"

# SELinux 兼容处理 (如果启用)
if command -v sestatus >/dev/null 2>&1; then
    if [ "$(sestatus | grep "Current mode" | awk '{print $3}')" == "enforcing" ]; then
        echo -e "${YELLOW}检测到 SELinux 开启，正在配置 httpd_sys_content_t 上下文...${NC}"
        sudo chcon -Rt httpd_sys_content_t "$FRONTEND_DIR" || true

        echo -e "${YELLOW}正在允许 Nginx 网络连接 (httpd_can_network_connect)...${NC}"
        sudo setsebool -P httpd_can_network_connect 1 || true
    fi
fi

sudo tee $NGINX_CONF <<EOF
server {
    listen 80;
    server_name _;

    # 前端静态文件
    location / {
        root $FRONTEND_DIR;
        index index.html;
        try_files \$uri \$uri/ /index.html;
    }

    location = /api {
        return 301 /api/;
    }

    # 后端 API 代理
    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # 文件下载代理
    location /files {
        proxy_pass http://127.0.0.1:8000/files;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }

    location /health {
        proxy_pass http://127.0.0.1:8000/health;
    }
}
EOF

# 移除默认配置 (防止端口冲突)
# 1. 移走 conf.d 下的 default.conf
if [ -f "/etc/nginx/conf.d/default.conf" ]; then
    echo -e "${YELLOW}备份并移除默认 Nginx 配置...${NC}"
    sudo mv /etc/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf.bak.$(date +%s)
fi

# 2. 移除 sites-enabled 下的 default (Ubuntu/Debian)
sudo rm -f /etc/nginx/sites-enabled/default 2>/dev/null || true

# 3. 处理 nginx.conf 中的默认 server 块 (Alibaba Cloud Linux / CentOS 特有)
# 只要检测到 nginx.conf 中有 server 块且监听 80 端口，就尝试注释掉
if grep -q "server {" /etc/nginx/nginx.conf && grep -q "listen" /etc/nginx/nginx.conf; then
    echo -e "${YELLOW}检测到 nginx.conf 中可能包含默认 server 配置，正在尝试清理...${NC}"
    sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak.$(date +%s)

    # 使用 sed 注释掉默认 server 块中的 listen 指令
    # 注意：这是一个比较激进的操作，假设主配置文件里的 server 块都是默认的
    # 如果用户有自定义的 server 块在 nginx.conf 里，可能会误伤
    # 但对于全新安装的环境，这是安全的。

    # 匹配 listen 80; 或 listen 80 default_server; 等变体
    sudo sed -i -E 's/^\s*listen\s+80.*;/# &/' /etc/nginx/nginx.conf
    sudo sed -i -E 's/^\s*listen\s+\[::\]:80.*;/# &/' /etc/nginx/nginx.conf
fi

# 检查并重启 Nginx
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

echo -e "${GREEN}=== 部署完成！ ===${NC}"

# 运行自检与修复
echo -e "${YELLOW}正在运行环境自检与修复...${NC}"
DIAG_SCRIPT="$SCRIPT_DIR/diagnose_and_fix.sh"
if [ -f "$DIAG_SCRIPT" ]; then
    chmod +x "$DIAG_SCRIPT"
    sudo "$DIAG_SCRIPT" || true
else
    echo -e "${RED}未找到诊断脚本: $DIAG_SCRIPT，跳过诊断。${NC}"
fi
get_public_ip() {
    local ip=""
    local token=""
    token="$(curl -fsS --max-time 2 -X PUT "http://100.100.100.200/latest/api/token" -H "X-aliyun-ecs-metadata-token-ttl-seconds:21600" 2>/dev/null || true)"
    if [ -n "$token" ]; then
        ip="$(curl -fsS --max-time 2 -H "X-aliyun-ecs-metadata-token: $token" "http://100.100.100.200/latest/meta-data/eipv4" 2>/dev/null || true)"
    else
        ip="$(curl -fsS --max-time 2 "http://100.100.100.200/latest/meta-data/eipv4" 2>/dev/null || true)"
    fi

    if [ -z "$ip" ]; then
        ip="$(curl -fsS --max-time 2 https://ifconfig.me 2>/dev/null || true)"
    fi
    if [ -z "$ip" ]; then
        ip="$(curl -fsS --max-time 2 https://api.ipify.org 2>/dev/null || true)"
    fi
    if [ -z "$ip" ]; then
        ip="$(curl -fsS --max-time 2 https://icanhazip.com 2>/dev/null | tr -d '\r\n' || true)"
    fi
    echo "$ip" | tr -d '\r\n'
}

PUBLIC_IP="$(get_public_ip)"

check_get_code() {
    curl -o /dev/null -s -w "%{http_code}" --max-time 8 "$1" || echo "000"
}

check_post_code() {
    curl -o /dev/null -s -w "%{http_code}" --max-time 12 -X POST -H "Content-Type: application/json" -d '{}' "$1" || echo "000"
}

print_check() {
    local name="$1"
    local code="$2"
    local allowed="$3"
    if [[ "$code" =~ ^(${allowed})$ ]]; then
        echo -e "${GREEN}✓ $name -> HTTP $code${NC}"
    else
        echo -e "${RED}✗ $name -> HTTP $code${NC}"
    fi
}

echo -e "${GREEN}接口可访问性检测:${NC}"
LOCAL_BACKEND_HEALTH_CODE="$(check_get_code "http://127.0.0.1:8000/health")"
LOCAL_GATEWAY_HEALTH_CODE="$(check_get_code "http://127.0.0.1/api/health")"
LOCAL_GATEWAY_PROCESS_CODE="$(check_post_code "http://127.0.0.1/api/process-video")"
print_check "本机直连后端 /health" "$LOCAL_BACKEND_HEALTH_CODE" "200"
print_check "本机通过网关 /api/health" "$LOCAL_GATEWAY_HEALTH_CODE" "200"
print_check "本机通过网关 /api/process-video" "$LOCAL_GATEWAY_PROCESS_CODE" "200|400|422"

if [ -n "$PUBLIC_IP" ]; then
    echo -e "前端访问地址: http://$PUBLIC_IP"
    PUBLIC_GATEWAY_HEALTH_CODE="$(check_get_code "http://$PUBLIC_IP/api/health")"
    PUBLIC_GATEWAY_PROCESS_CODE="$(check_post_code "http://$PUBLIC_IP/api/process-video")"
    print_check "公网地址 /api/health" "$PUBLIC_GATEWAY_HEALTH_CODE" "200"
    print_check "公网地址 /api/process-video" "$PUBLIC_GATEWAY_PROCESS_CODE" "200|400|422"
    echo -e "Postman baseUrl: http://$PUBLIC_IP/api"
    echo -e "Postman health: http://$PUBLIC_IP/api/health"
else
    echo -e "前端访问地址: http://<你的服务器公网IP>"
    echo -e "Postman baseUrl: http://<你的服务器公网IP>/api"
fi
echo -e "后端服务状态: systemctl status vedio2mind"
echo -e "Nginx 状态: systemctl status nginx"
