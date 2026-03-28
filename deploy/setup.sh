#!/bin/bash

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Vedio2Mind 部署脚本 ===${NC}"

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "正在安装 Docker..."
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
else
    echo -e "${GREEN}Docker 已安装${NC}"
fi

# 检查 Docker Compose 是否安装
if ! command -v docker-compose &> /dev/null; then
    echo "正在安装 Docker Compose..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
else
    echo -e "${GREEN}Docker Compose 已安装${NC}"
fi

# 检查 .env 文件
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        echo "正在创建 .env 文件..."
        cp .env.example .env
        echo -e "${RED}请编辑 .env 文件配置您的 API Key${NC}"
        echo "编辑器打开 .env..."
        # 尝试使用 nano 或 vim 打开
        if command -v nano &> /dev/null; then
            nano .env
        elif command -v vim &> /dev/null; then
            vim .env
        else
            echo "请手动编辑 .env 文件"
        fi
    else
        echo -e "${RED}错误：找不到 .env.example 文件${NC}"
        exit 1
    fi
fi

# 启动服务
echo "正在构建并启动服务..."
docker-compose up -d --build

get_public_ip() {
    local ip=""
    ip="$(curl -fsS --max-time 3 ifconfig.me 2>/dev/null || true)"
    if [ -z "$ip" ]; then
        ip="$(curl -fsS --max-time 3 https://api.ipify.org 2>/dev/null || true)"
    fi
    echo "$ip" | tr -d '\r\n'
}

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

if [ $? -eq 0 ]; then
    echo -e "${GREEN}=== 部署成功！===${NC}"
    PUBLIC_IP="$(get_public_ip)"
    LOCAL_BACKEND_HEALTH_CODE="$(check_get_code "http://127.0.0.1:8000/health")"
    LOCAL_GATEWAY_HEALTH_CODE="$(check_get_code "http://127.0.0.1/api/health")"
    LOCAL_GATEWAY_PROCESS_CODE="$(check_post_code "http://127.0.0.1/api/process-video")"
    print_check "本机直连后端 /health" "$LOCAL_BACKEND_HEALTH_CODE" "200"
    print_check "本机通过网关 /api/health" "$LOCAL_GATEWAY_HEALTH_CODE" "200"
    print_check "本机通过网关 /api/process-video" "$LOCAL_GATEWAY_PROCESS_CODE" "200|400|422"

    if [ -n "$PUBLIC_IP" ]; then
        echo "前端访问地址: http://$PUBLIC_IP"
        echo "后端 API 地址: http://$PUBLIC_IP/api"
        PUBLIC_GATEWAY_HEALTH_CODE="$(check_get_code "http://$PUBLIC_IP/api/health")"
        PUBLIC_GATEWAY_PROCESS_CODE="$(check_post_code "http://$PUBLIC_IP/api/process-video")"
        print_check "公网地址 /api/health" "$PUBLIC_GATEWAY_HEALTH_CODE" "200"
        print_check "公网地址 /api/process-video" "$PUBLIC_GATEWAY_PROCESS_CODE" "200|400|422"
        echo "Postman baseUrl: http://$PUBLIC_IP/api"
        echo "Postman health: http://$PUBLIC_IP/api/health"
    else
        echo "前端访问地址: http://<你的服务器公网IP>"
        echo "后端 API 地址: http://<你的服务器公网IP>/api"
        echo "Postman baseUrl: http://<你的服务器公网IP>/api"
    fi
else
    echo -e "${RED}部署失败，请检查日志${NC}"
    docker-compose logs -f
fi
