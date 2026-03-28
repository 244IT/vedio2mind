#!/bin/bash

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}=== Vedio2Mind 部署诊断工具 ===${NC}"
echo "正在检查系统状态..."

# 1. 检查 Nginx 服务状态
echo -e "\n${YELLOW}[1/5] 检查 Nginx 服务...${NC}"
if systemctl is-active --quiet nginx; then
    echo -e "${GREEN}✓ Nginx 正在运行${NC}"
else
    echo -e "${RED}✗ Nginx 未运行${NC}"
    echo "尝试启动 Nginx..."
    sudo systemctl start nginx
    if systemctl is-active --quiet nginx; then
        echo -e "${GREEN}✓ Nginx 启动成功${NC}"
    else
        echo -e "${RED}✗ Nginx 启动失败，错误日志：${NC}"
        sudo journalctl -u nginx -n 10 --no-pager
    fi
fi

# 2. 检查 80 端口
echo -e "\n${YELLOW}[2/5] 检查 80 端口监听...${NC}"
if ss -tuln | grep -q ":80 "; then
    echo -e "${GREEN}✓ 80 端口正在监听${NC}"
else
    echo -e "${RED}✗ 80 端口未被监听 (可能是 Nginx 配置错误或未启动)${NC}"
fi

# 3. 检查前端文件和权限
echo -e "\n${YELLOW}[3/5] 检查前端文件...${NC}"
FRONTEND_DIR="/var/www/vedio2mind"
if [ -d "$FRONTEND_DIR" ]; then
    echo -e "${GREEN}✓ 前端目录存在: $FRONTEND_DIR${NC}"
    if [ -f "$FRONTEND_DIR/index.html" ]; then
        echo -e "${GREEN}✓ index.html 存在${NC}"
    else
        echo -e "${RED}✗ index.html 缺失！前端构建可能失败${NC}"
    fi

    # 检查权限
    OWNER=$(stat -c '%U' "$FRONTEND_DIR")
    if [ "$OWNER" == "nginx" ]; then
        echo -e "${GREEN}✓ 目录权限正确 (nginx)${NC}"
    else
        echo -e "${RED}✗ 目录所有者错误: $OWNER (应为 nginx)${NC}"
        echo "正在修复权限..."
        sudo chown -R nginx:nginx "$FRONTEND_DIR"
    fi
else
    echo -e "${RED}✗ 前端目录不存在！${NC}"
fi

# 4. 检查后端服务
echo -e "\n${YELLOW}[4/5] 检查后端服务...${NC}"
if systemctl is-active --quiet vedio2mind; then
    echo -e "${GREEN}✓ 后端服务正在运行${NC}"
else
    echo -e "${RED}✗ 后端服务未运行${NC}"
    echo "尝试启动后端..."
    sudo systemctl start vedio2mind
    sudo journalctl -u vedio2mind -n 10 --no-pager
fi

# 5. 安全检查 (SELinux/Firewalld)
echo -e "\n${YELLOW}[5/6] 安全检查...${NC}"
if command -v sestatus >/dev/null 2>&1; then
    SELINUX_STATUS=$(sestatus | grep "Current mode" | awk '{print $3}')
    echo "SELinux 状态: $SELINUX_STATUS"
    if [ "$SELINUX_STATUS" == "enforcing" ]; then
        echo -e "${YELLOW}警告: SELinux 处于 enforcing 模式，可能阻止 Nginx 访问文件。${NC}"
        echo "建议执行: sudo setenforce 0 (临时禁用测试)"
    fi
fi

if systemctl is-active --quiet firewalld; then
    echo -e "${YELLOW}警告: firewalld 正在运行，请确保放行 80 端口。${NC}"
    echo "检查命令: sudo firewall-cmd --list-all"
else
    echo "firewalld 未运行 (正常，阿里云主要靠安全组)"
fi

# 6. 本地连接测试
echo -e "\n${YELLOW}[6/6] 本地连接测试...${NC}"
HTTP_CODE=$(curl -o /dev/null -s -w "%{http_code}\n" http://localhost)
if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✓ 本地访问成功 (HTTP 200)${NC}"
    echo -e "${GREEN}如果外网无法访问，请检查阿里云【安全组】是否开放了 80 端口！${NC}"
else
    echo -e "${RED}✗ 本地访问失败，HTTP 状态码: $HTTP_CODE${NC}"
    echo "查看 Nginx 错误日志 (最后 20 行):"
    sudo tail -n 20 /var/log/nginx/error.log
fi

GET_CODE() {
    curl -o /dev/null -s -w "%{http_code}" --max-time 8 "$1" || echo "000"
}

POST_CODE() {
    curl -o /dev/null -s -w "%{http_code}" --max-time 12 -X POST -H "Content-Type: application/json" -d '{}' "$1" || echo "000"
}

show_result() {
    local name="$1"
    local code="$2"
    local allowed="$3"
    if [[ "$code" =~ ^(${allowed})$ ]]; then
        echo -e "${GREEN}✓ $name -> HTTP $code${NC}"
    else
        echo -e "${RED}✗ $name -> HTTP $code${NC}"
    fi
}

PUBLIC_IP="$(curl -fsS --max-time 3 ifconfig.me 2>/dev/null || true)"
if [ -z "$PUBLIC_IP" ]; then
    PUBLIC_IP="$(curl -fsS --max-time 3 https://api.ipify.org 2>/dev/null || true)"
fi

echo -e "\n${YELLOW}API 可访问性测试...${NC}"
show_result "本机直连后端 /health" "$(GET_CODE "http://127.0.0.1:8000/health")" "200"
show_result "本机通过网关 /api/health" "$(GET_CODE "http://127.0.0.1/api/health")" "200"
show_result "本机通过网关 /api/process-video" "$(POST_CODE "http://127.0.0.1/api/process-video")" "200|400|422"

if [ -n "$PUBLIC_IP" ]; then
    show_result "公网地址 /api/health" "$(GET_CODE "http://$PUBLIC_IP/api/health")" "200"
    show_result "公网地址 /api/process-video" "$(POST_CODE "http://$PUBLIC_IP/api/process-video")" "200|400|422"
    echo "Postman baseUrl: http://$PUBLIC_IP/api"
    echo "Postman health: http://$PUBLIC_IP/api/health"
else
    echo "Postman baseUrl: http://<你的服务器公网IP>/api"
fi

echo -e "\n${GREEN}=== 诊断结束 ===${NC}"
