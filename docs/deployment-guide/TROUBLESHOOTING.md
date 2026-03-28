# 常见问题排查 (Troubleshooting)

## 1. 连接与权限问题

### SSH 连接被拒绝 (Permission denied)

**现象**: 使用 VS Code 或 SSH 客户端连接服务器时提示 `Permission denied (publickey)`.
**原因**: 服务器未配置 SSH 密钥，或未启用密码登录。
**解决方案**:

1. 登录阿里云网页控制台 -> 远程连接。
2. 修改 `/etc/ssh/sshd_config`，设置 `PasswordAuthentication yes`。
3. 重启 SSH 服务: `service sshd restart`。
4. 或者使用私钥连接 (推荐)。

### Docker 权限不足

**现象**: 执行 docker 命令提示 `permission denied`.
**解决方案**:
确保当前用户在 docker 组中（如果您使用 root 用户则无需此操作）：

```bash
sudo usermod -aG docker $USER
newgrp docker
```

## 2. 服务启动失败

### Docker 拉取镜像超时 (i/o timeout)

**现象**: 构建时报错 `failed to resolve source metadata ... dial tcp ... i/o timeout`.
**原因**: 国内服务器无法直接访问 Docker Hub 官方源，且公共镜像源不稳定。
**解决方案**:

1. **(推荐) 配置阿里云专属加速器**：
   - 登录 [阿里云容器镜像服务控制台](https://cr.console.aliyun.com/cn-hangzhou/instances/mirrors)
   - 复制您的专属加速器地址（格式如 `https://xxxxxx.mirror.aliyuncs.com`）
   - 将其替换到下方配置的第一个位置

2. **使用第三方镜像源**：

```bash
sudo mkdir -p /etc/docker
sudo tee /etc/docker/daemon.json <<-'EOF'
{
  "registry-mirrors": [
    "https://docker.1panel.live",
    "https://hub.rat.dev",
    "https://docker.chenby.cn",
    "https://docker.m.daocloud.io"
  ]
}
EOF
sudo systemctl daemon-reload
sudo systemctl restart docker
```

### 缺少环境变量 (LLM_API_KEY variable is not set)

**现象**: 启动时警告 `The "LLM_API_KEY" variable is not set`。
**原因**: 未创建 `.env` 文件或文件中未填入 Key。
**解决方案**:

```bash
cd deploy
cp .env.example .env
vim .env
# 填入您的 API Key
```

### 端口冲突

**现象**: `docker compose up` 报错 `Bind for 0.0.0.0:80 failed: port is already allocated`.
**原因**: 80 端口被其他服务（如系统自带的 Apache/Nginx）占用。
**解决方案**:

1. 检查占用: `netstat -tulpn | grep :80`
2. 停止占用服务: `systemctl stop httpd` 或 `systemctl stop nginx`
3. 或者修改 `docker-compose.yml` 中的前端映射端口。

### 容器不断重启 (Restarting)

**现象**: `docker compose ps` 显示状态为 `Restarting`.
**排查**: 查看日志 `docker compose logs backend`。
**常见原因**:

- API Key 未配置或配置错误。
- 内存不足导致 OOM (Out Of Memory)。建议服务器至少 4GB 内存。

## 3. 功能异常

### 无法上传/下载文件

**现象**: 前端显示网络错误，或生成的文件无法访问。
**原因**: Nginx 代理配置错误或目录权限问题。
**解决方案**:

- 检查 `frontend/vue2/nginx.conf` 是否正确配置了 `/api` 和 `/files` 的反向代理。
- 确保 `output` 目录有写入权限。

### 思维导图生成失败

**现象**: 任务一直卡在"生成中"。
**原因**: 浏览器插件崩溃或超时。
**解决方案**:

- 检查服务器是否安装了必要的依赖库（Docker 镜像中通常已包含）。
- 尝试重启服务: `docker compose restart backend`.
