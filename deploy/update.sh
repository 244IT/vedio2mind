#!/bin/bash

# Vedio2Mind 快速更新与重启脚本
# 用法：
#   ./update.sh           # 更新全部 (默认)
#   ./update.sh frontend  # 只更新前端
#   ./update.sh backend   # 只更新后端

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

TARGET=${1:-all}

echo -e "${GREEN}=== 开始更新 Vedio2Mind ($TARGET) ===${NC}"

# 1. 确定项目根目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# 假设 update.sh 在 vedio2mind/deploy 下，向上两级是 vedio2mind，再向上一级是 Trae
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"

# 2. 拉取最新代码
echo -e "${YELLOW}[1/4] 拉取 Git 最新代码...${NC}"
if [ -d "$PROJECT_ROOT/.git" ]; then
    echo "正在拉取 origin main (根目录: $PROJECT_ROOT)..."
    git -C "$PROJECT_ROOT" pull origin main
    if [ $? -ne 0 ]; then
        echo -e "${RED}代码拉取失败，请检查网络或手动解决冲突。${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}警告：未检测到 Git 仓库，跳过拉取步骤。${NC}"
fi

# 3. 更新后端 (Python)
if [ "$TARGET" == "backend" ] || [ "$TARGET" == "all" ]; then
    echo -e "${YELLOW}[2/4] 更新后端服务...${NC}"
    SERVER_DIR="$PROJECT_ROOT/vedio2mind/server/python"

    if [ -d "$SERVER_DIR" ]; then
        cd "$SERVER_DIR"

        # 激活虚拟环境
        if [ -d "venv" ]; then
            # 移除 source 依赖，改用绝对路径
            # source venv/bin/activate
            PIP_CMD="./venv/bin/pip"
            
            # 安装依赖 (防止 requirements.txt 变动)
            echo "检查并安装 Python 依赖..."
            if [ -x "$PIP_CMD" ]; then
                $PIP_CMD install -r requirements.txt
                
                # 强制升级 yt-dlp (防止 B站 412 错误)
                echo "尝试升级 yt-dlp..."
                $PIP_CMD install --upgrade yt-dlp
            else
                echo -e "${RED}错误：虚拟环境中的 pip 不可执行: $PIP_CMD${NC}"
            fi
        else
            echo -e "${RED}错误：未找到 Python 虚拟环境 (venv)。${NC}"
            echo "尝试创建..."
            python3 -m venv venv
            
            PIP_CMD="./venv/bin/pip"
            if [ -x "$PIP_CMD" ]; then
                $PIP_CMD install -r requirements.txt
            else
                 echo -e "${RED}严重错误：创建虚拟环境后仍无法找到 pip。${NC}"
            fi
        fi

        # 重启服务
        echo "重启 systemd 服务..."
        sudo systemctl restart vedio2mind

        # 简单检查
        sleep 2
        if systemctl is-active --quiet vedio2mind; then
            echo -e "${GREEN}✓ 后端服务重启成功${NC}"
        else
            echo -e "${RED}✗ 后端服务启动失败！${NC}"
            sudo journalctl -u vedio2mind -n 20 --no-pager
        fi
    else
        echo -e "${RED}找不到后端目录: $SERVER_DIR${NC}"
    fi
fi

# 4. 更新前端 (Vue)
if [ "$TARGET" == "frontend" ] || [ "$TARGET" == "all" ]; then
    echo -e "${YELLOW}[3/4] 更新前端资源...${NC}"
    FRONTEND_SRC="$PROJECT_ROOT/vedio2mind/frontend/vue2"

    if [ -d "$FRONTEND_SRC" ]; then
        cd "$FRONTEND_SRC"

        # 安装依赖 (如果 package.json 变了)
        if [ -f "package-lock.json" ]; then
             echo "安装/更新前端依赖..."
             npm install --silent
        fi

        # 构建
        echo "正在构建前端项目 (npm run build)..."
        npm run build

        # 部署到 Nginx 目录
        WEB_ROOT="/var/www/vedio2mind"
        echo "部署到 $WEB_ROOT ..."

        # 备份旧文件 (可选)
        # sudo cp -r "$WEB_ROOT" "${WEB_ROOT}_bak_$(date +%s)"

        sudo mkdir -p "$WEB_ROOT"

        # 优先使用 rsync 同步
        if command -v rsync >/dev/null 2>&1; then
            sudo rsync -a --delete dist/ "$WEB_ROOT/"
        else
            sudo rm -rf "$WEB_ROOT"/*
            sudo cp -a dist/. "$WEB_ROOT/"
        fi

        # 修复权限
        sudo chown -R nginx:nginx "$WEB_ROOT" 2>/dev/null || sudo chown -R www-data:www-data "$WEB_ROOT" 2>/dev/null
        sudo chmod -R 755 "$WEB_ROOT"

        # 修复 SELinux (如果开启)
        if command -v sestatus >/dev/null 2>&1 && [ "$(sestatus | grep "Current mode" | awk '{print $3}')" == "enforcing" ]; then
            echo "修复 SELinux 上下文..."
            sudo chcon -Rt httpd_sys_content_t "$WEB_ROOT"
        fi

        echo -e "${GREEN}✓ 前端更新完成${NC}"
    else
        echo -e "${RED}找不到前端目录: $FRONTEND_SRC${NC}"
    fi
fi

# 5. 运行诊断
echo -e "${YELLOW}[4/4] 运行最终检查...${NC}"
cd "$SCRIPT_DIR"
if [ -x "./diagnose_and_fix.sh" ]; then
    sudo ./diagnose_and_fix.sh
else
    echo "诊断脚本不可执行或不存在，跳过。"
fi

echo -e "${GREEN}=== 更新流程结束 ===${NC}"
