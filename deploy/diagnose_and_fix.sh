#!/bin/bash

# Vedio2Mind 全能诊断与修复脚本
# 功能：自动检测并修复 SELinux、Nginx 配置冲突、后端服务状态、网络连通性
# 用法：sudo ./diagnose_and_fix.sh

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}=============================================${NC}"
echo -e "${BLUE}    Vedio2Mind 自动诊断与修复工具 v2.0    ${NC}"
echo -e "${BLUE}=============================================${NC}"

# 0. 权限检查
if [ "$EUID" -ne 0 ]; then
  echo -e "${RED}请使用 sudo 或 root 权限运行此脚本！${NC}"
  exit 1
fi

# ---------------------------------------------------------
# 1. SELinux 深度检查与修复
# ---------------------------------------------------------
echo -e "\n${YELLOW}[1/5] 检查系统安全策略 (SELinux)...${NC}"
if command -v sestatus >/dev/null 2>&1; then
    SELINUX_MODE=$(sestatus | grep "Current mode" | awk '{print $3}')
    echo "SELinux 模式: $SELINUX_MODE"
    
    if [ "$SELINUX_MODE" == "enforcing" ]; then
        # 1.1 允许 Nginx 联网 (关键修复)
        echo -e "正在检查 httpd_can_network_connect..."
        if [ "$(getsebool httpd_can_network_connect | awk '{print $3}')" != "on" ]; then
            echo -e "${YELLOW}发现 Nginx 联网权限被禁用，正在开启...${NC}"
            setsebool -P httpd_can_network_connect 1
            echo -e "${GREEN}✓ 已开启 httpd_can_network_connect${NC}"
        else
            echo -e "${GREEN}✓ Nginx 联网权限已开启${NC}"
        fi

        # 1.2 修复文件上下文
        FRONTEND_DIR="/var/www/vedio2mind"
        if [ -d "$FRONTEND_DIR" ]; then
            echo -e "正在修复前端目录 SELinux 上下文..."
            chcon -Rt httpd_sys_content_t "$FRONTEND_DIR"
            echo -e "${GREEN}✓ 前端目录上下文已修复${NC}"
        fi
    else
        echo -e "${GREEN}SELinux 未强制执行，无需修复。${NC}"
    fi
else
    echo "未检测到 SELinux，跳过。"
fi

# ---------------------------------------------------------
# 2. Nginx 配置冲突检查与清理
# ---------------------------------------------------------
echo -e "\n${YELLOW}[2/5] 检查 Nginx 配置冲突...${NC}"

NGINX_RELOAD_NEEDED=false

# 2.1 移除 default.conf
if [ -f "/etc/nginx/conf.d/default.conf" ]; then
    echo -e "${YELLOW}发现默认配置 default.conf，正在备份移除...${NC}"
    mv /etc/nginx/conf.d/default.conf "/etc/nginx/conf.d/default.conf.bak.$(date +%s)"
    NGINX_RELOAD_NEEDED=true
fi

# 2.2 移除 sites-enabled/default
if [ -f "/etc/nginx/sites-enabled/default" ]; then
    echo -e "${YELLOW}发现 sites-enabled/default，正在移除...${NC}"
    rm -f /etc/nginx/sites-enabled/default
    NGINX_RELOAD_NEEDED=true
fi

# 2.3 处理 nginx.conf 中的默认 server
if [ -f "/etc/nginx/nginx.conf" ]; then
    if grep -q "server {" /etc/nginx/nginx.conf && grep -E "^\s*listen\s+80" /etc/nginx/nginx.conf; then
        echo -e "${YELLOW}检测到 nginx.conf 中启用了默认 server，正在禁用...${NC}"
        cp /etc/nginx/nginx.conf "/etc/nginx/nginx.conf.bak.$(date +%s)"
        sed -i -E 's/^\s*listen\s+80.*;/# &/' /etc/nginx/nginx.conf
        sed -i -E 's/^\s*listen\s+\[::\]:80.*;/# &/' /etc/nginx/nginx.conf
        NGINX_RELOAD_NEEDED=true
        echo -e "${GREEN}✓ 已注释 nginx.conf 中的默认监听${NC}"
    fi
fi

if [ "$NGINX_RELOAD_NEEDED" = true ]; then
    echo -e "${GREEN}配置已清理，稍后将重载 Nginx。${NC}"
else
    echo -e "${GREEN}✓ 未发现明显的配置冲突。${NC}"
fi

# ---------------------------------------------------------
# 3. 后端服务健康检查
# ---------------------------------------------------------
echo -e "\n${YELLOW}[3/5] 检查后端服务 (Python)...${NC}"

# 3.1 检查进程状态
if systemctl is-active --quiet vedio2mind; then
    echo -e "${GREEN}✓ systemd 服务 (vedio2mind) 正在运行${NC}"
else
    echo -e "${RED}✗ 后端服务未运行${NC}"
    echo "正在尝试启动..."
    systemctl restart vedio2mind
    sleep 3
fi

# 3.2 检查端口监听
if ss -tuln | grep -q ":8000 "; then
    echo -e "${GREEN}✓ 后端端口 (8000) 正在监听${NC}"
else
    echo -e "${RED}✗ 后端端口 (8000) 未监听！服务可能启动失败。${NC}"
    echo -e "${YELLOW}>>> 建议操作：${NC}"
    echo "1. 查看详细错误日志："
    echo "   sudo journalctl -u vedio2mind -n 50 --no-pager"
    echo "2. 尝试手动运行后端 (排查环境问题)："
    echo "   cd /path/to/server/python && ./venv/bin/python run.py"
    # 尝试再次重启
    echo "正在尝试最后一次重启..."
    systemctl restart vedio2mind
    sleep 5
fi

# 3.3 内部健康检查 (直接访问后端)
echo "正在尝试直接访问后端接口 (http://127.0.0.1:8000/health)..."
HTTP_CODE=$(curl -o /dev/null -s -w "%{http_code}\n" --max-time 5 http://127.0.0.1:8000/health)
if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✓ 后端内部接口响应正常${NC}"
else
    echo -e "${RED}✗ 后端内部接口响应异常 (代码: $HTTP_CODE)${NC}"
    echo -e "${YELLOW}>>> 建议操作：${NC}"
    echo "1. 检查依赖是否安装完整："
    echo "   cat /var/www/vedio2mind/server/python/log/err*.log"
    echo "2. 实时查看日志："
    echo "   sudo journalctl -u vedio2mind -f"
fi

# ---------------------------------------------------------
# 4. Nginx 代理与前端检查
# ---------------------------------------------------------
echo -e "\n${YELLOW}[4/5] 检查 Nginx 代理与前端...${NC}"

# 4.1 检查 Nginx 状态
if systemctl is-active --quiet nginx; then
    echo -e "${GREEN}✓ Nginx 服务正在运行${NC}"
else
    echo -e "${RED}✗ Nginx 未运行，正在启动...${NC}"
    systemctl start nginx
fi

# 4.2 重载配置 (如果之前有修改)
if [ "$NGINX_RELOAD_NEEDED" = true ]; then
    echo "正在重载 Nginx 配置..."
    if nginx -t >/dev/null 2>&1; then
        nginx -s reload
        echo -e "${GREEN}✓ Nginx 重载成功${NC}"
    else
        echo -e "${RED}✗ Nginx 配置测试失败！${NC}"
        echo -e "${YELLOW}>>> 建议操作：${NC}"
        echo "1. 查看具体配置错误："
        echo "   sudo nginx -t"
        echo "2. 检查配置文件："
        echo "   ls -l /etc/nginx/conf.d/"
    fi
fi

# 4.3 外部连通性测试 (通过 Nginx 访问后端)
echo "正在测试 Nginx 到后端的转发 (http://127.0.0.1/api/health)..."
PROXY_CODE=$(curl -o /dev/null -s -w "%{http_code}\n" --max-time 5 http://127.0.0.1/api/health)

if [ "$PROXY_CODE" == "200" ]; then
    echo -e "${GREEN}✓ Nginx 反向代理正常工作 (HTTP 200)${NC}"
    echo -e "${GREEN}恭喜！前后端内部连通性正常。${NC}"
elif [ "$PROXY_CODE" == "502" ]; then
    echo -e "${RED}✗ 502 Bad Gateway${NC}"
    echo -e "${YELLOW}>>> 原因分析：Nginx 无法连接到后端 (127.0.0.1:8000)${NC}"
    echo -e "${YELLOW}>>> 建议操作：${NC}"
    echo "1. 查看 Nginx 错误日志 (关键)："
    echo "   sudo tail -n 20 /var/log/nginx/error.log"
    echo "2. 确认 SELinux 是否允许网络连接："
    echo "   getsebool httpd_can_network_connect"
elif [ "$PROXY_CODE" == "403" ] || [ "$PROXY_CODE" == "404" ]; then
    echo -e "${RED}✗ HTTP $PROXY_CODE${NC}"
    echo -e "${YELLOW}>>> 原因分析：权限不足或路径错误${NC}"
    echo -e "${YELLOW}>>> 建议操作：${NC}"
    echo "1. 检查 Nginx 错误日志："
    echo "   sudo tail -n 20 /var/log/nginx/error.log"
    echo "2. 检查目录权限："
    echo "   namei -om /var/www/vedio2mind"
else
    echo -e "${RED}✗ 异常状态码: $PROXY_CODE${NC}"
    echo "请检查 Nginx 日志：sudo tail -n 20 /var/log/nginx/error.log"
fi

# ---------------------------------------------------------
# 5. 防火墙与外部访问提示
# ---------------------------------------------------------
echo -e "\n${YELLOW}[5/5] 外部访问检查提示...${NC}"

# 检查本地防火墙
if command -v firewall-cmd >/dev/null 2>&1 && systemctl is-active --quiet firewalld; then
    echo -e "${YELLOW}检测到 firewalld 运行中...${NC}"
    if firewall-cmd --list-ports | grep -q "80/tcp" || firewall-cmd --list-services | grep -q "http"; then
        echo -e "${GREEN}✓ firewalld 已放行 HTTP/80${NC}"
    else
        echo -e "${RED}✗ firewalld 未放行 HTTP！正在修复...${NC}"
        firewall-cmd --permanent --add-service=http
        firewall-cmd --reload
        echo -e "${GREEN}✓ 已添加 http 服务放行${NC}"
    fi
fi

if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "active"; then
    echo -e "${YELLOW}检测到 UFW 运行中...${NC}"
    if ufw status | grep -q "80.*ALLOW"; then
        echo -e "${GREEN}✓ UFW 已放行 80 端口${NC}"
    else
        echo -e "${RED}✗ UFW 未放行 80！正在修复...${NC}"
        ufw allow 80/tcp
        echo -e "${GREEN}✓ 已添加 80 端口放行${NC}"
    fi
fi

echo -e "\n${BLUE}=============================================${NC}"
echo -e "${GREEN}诊断与修复流程结束！${NC}"

# 失败总结逻辑
if [ "$PROXY_CODE" != "200" ] || ! systemctl is-active --quiet vedio2mind; then
    echo -e "\n${RED}=============================================${NC}"
    echo -e "${RED}⚠️  检测到关键服务异常，请执行以下手动排查命令：${NC}"
    echo -e "${RED}=============================================${NC}"
    
    echo -e "${YELLOW}1. 如果后端未启动或 502 错误：${NC}"
    echo "   sudo journalctl -u vedio2mind -n 50 --no-pager"
    echo "   sudo tail -f /var/log/nginx/error.log"
    
    echo -e "\n${YELLOW}2. 如果是权限/SELinux 问题：${NC}"
    echo "   sudo grep nginx /var/log/audit/audit.log | audit2allow -w"
    
    echo -e "\n${YELLOW}3. 检查端口占用：${NC}"
    echo "   sudo ss -tulnp | grep :80"
fi

echo -e "\n如果外网仍无法访问，请务必检查云厂商（阿里云/腾讯云/AWS）的【安全组】设置，确保入方向放行 TCP 80 端口。"
echo -e "${BLUE}=============================================${NC}"
