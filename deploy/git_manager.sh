#!/bin/bash

# 功能：在 deploy 目录下直接操作项目根目录的 Git
# 用法：./git_manager.sh <git命令>
# 示例：./git_manager.sh status
#       ./git_manager.sh pull
#       ./git_manager.sh add .

# 1. 确定项目根目录 (假设 deploy 目录在 vedio2mind/deploy，根目录是上两级)
# 获取脚本所在的绝对路径
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# 计算根目录路径
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

echo -e "\033[0;34m>>> 正在操作 Git 仓库根目录: $PROJECT_ROOT\033[0m"

# 2. 执行 Git 命令
# -C 参数告诉 git 在指定目录下运行
git -C "$PROJECT_ROOT" "$@"
