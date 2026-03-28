# Bili2Mind 部署指南

本文档提供多种部署方案，从简单到复杂，适合不同场景。

---

## 📋 目录

- [方案对比](#方案对比)
- [方案一：Docker Compose 部署（推荐）](#方案一docker-compose-部署推荐)
- [方案二：Railway + Vercel 部署](#方案二railway--vercel-部署)
- [方案三：传统云服务器部署](#方案三传统云服务器部署)
- [方案四：Kubernetes 部署](#方案四kubernetes-部署)
- [云服务商推荐](#云服务商推荐)
- [常见问题](#常见问题)

---

## 方案对比

| 方案 | 难度 | 成本/月 | 适合场景 | 自动扩展 |
|------|------|---------|----------|----------|
| Docker Compose | ⭐ | ¥50-150 | 个人/小团队 | ❌ |
| Railway + Vercel | ⭐⭐ | ¥20-50 | 快速上线 | ✅ |
| 云服务器 | ⭐⭐⭐ | ¥80-200 | 完全控制 | ❌ |
| Kubernetes | ⭐⭐⭐⭐ | ¥200+ | 大规模应用 | ✅ |

---

## 方案一：Docker Compose 部署（推荐）

### 1. 前置要求

- Docker 20.10+
- Docker Compose 2.0+
- 4GB+ 内存
- 20GB+ 硬盘

### 2. 克隆项目

```bash
git clone https://github.com/your-username/bili2mind.git
cd bili2mind
```

### 3. 配置与启动

进入 `deploy` 目录并使用一键部署脚本：

```bash
cd deploy
cp .env.example .env
# 编辑 .env 文件，填入您的 API Key 等配置
vim .env

# 给脚本执行权限并运行
chmod +x setup.sh
./setup.sh
```

或者手动运行 Docker Compose：

```bash
# 确保已安装 Docker 和 Docker Compose
cd deploy
cp .env.example .env
# 编辑配置
vim .env

# 构建并启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f
```

### 4. 访问应用

- 前端：http://服务器IP
- 后端 API：http://服务器IP:8000
- API 文档：http://服务器IP:8000/docs

---

## 方案二：Railway + Vercel 部署

### 架构图

```
用户 → Vercel (前端)
        ↓
    Railway (后端 API)
        ↓
    DeepSeek API
```

### 2.1 部署后端到 Railway

#### 步骤 1：准备 GitHub 仓库

```bash
# 初始化 Git
git init
git add .
git commit -m "Initial commit"

# 推送到 GitHub
git remote add origin https://github.com/your-username/bili2mind.git
git push -u origin main
```

#### 步骤 2：创建 Railway 项目

1. 访问 [Railway](https://railway.app)
2. 使用 GitHub 登录
3. 点击 "New Project" → "Deploy from GitHub repo"
4. 选择 `bili2mind` 仓库
5. 设置 Root Directory 为 `server/python`

#### 步骤 3：配置环境变量

在 Railway 项目设置中添加：

```bash
LLM_PROVIDER=deepseek
LLM_API_KEY=your_api_key_here
LLM_BASE_URL=https://api.deepseek.com
LLM_MODEL=deepseek-chat
PORT=8000
```

#### 步骤 4：添加 Dockerfile 配置

Railway 会自动检测 `Dockerfile` 并构建。

#### 步骤 5：获取后端 URL

部署完成后，Railway 会提供一个域名，如：
`https://bili2mind-backend.railway.app`

### 2.2 部署前端到 Vercel

#### 步骤 1：修改 API 地址

编辑 `frontend/vue2/src/api/video.js`：

```javascript
const API_BASE_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000';
```

#### 步骤 2：创建 Vercel 项目

1. 访问 [Vercel](https://vercel.com)
2. 使用 GitHub 登录
3. 点击 "New Project"
4. 选择 `bili2mind` 仓库
5. 设置 Root Directory 为 `frontend/vue2`

#### 步骤 3：配置环境变量

在 Vercel 项目设置中添加：

```bash
VUE_APP_API_URL=https://bili2mind-backend.railway.app
```

#### 步骤 4：部署

点击 "Deploy"，Vercel 会自动构建和部署。

### 2.3 配置 CORS

在 `server/python/src/server/api_server.py` 中：

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://bili2mind-frontend.vercel.app",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 2.4 成本估算

| 服务 | 免费额度 | 超出后费用 |
|------|----------|------------|
| Railway | $5/月 | $0.000463/GB-hour |
| Vercel | 100GB 带宽 | $20/月 Pro |
| **总计** | **约 $5/月** | **约 ¥35/月** |

---

## 方案三：传统云服务器部署

### 3.1 推荐配置

| 配置项 | 最低配置 | 推荐配置 |
|--------|----------|----------|
| CPU | 2核 | 4核 |
| 内存 | 4GB | 8GB |
| 硬盘 | 40GB SSD | 80GB SSD |
| 带宽 | 3Mbps | 5Mbps |

### 3.2 购买服务器

#### 阿里云 ECS

1. 访问 [阿里云 ECS](https://www.aliyun.com/product/ecs)
2. 选择配置：
   - 实例规格：ecs.c6.large（2核4GB）
   - 镜像：Ubuntu 22.04
   - 存储：40GB SSD
   - 带宽：5Mbps
3. 预估费用：约 ¥100-150/月

#### 腾讯云 CVM

1. 访问 [腾讯云 CVM](https://cloud.tencent.com/product/cvm)
2. 选择配置：
   - 实例规格：S5.MEDIUM4（2核4GB）
   - 镜像：Ubuntu 22.04
   - 存储：40GB SSD
   - 带宽：5Mbps
3. 预估费用：约 ¥80-120/月

### 3.3 连接服务器

```bash
# SSH 连接
ssh root@your_server_ip

# 或使用密钥
ssh -i your_key.pem ubuntu@your_server_ip
```

### 3.4 安装 Docker

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Docker
curl -fsSL https://get.docker.com | sh

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker

# 添加当前用户到 docker 组
sudo usermod -aG docker $USER
```

### 3.5 部署应用

```bash
# 创建应用目录
mkdir -p /opt/bili2mind
cd /opt/bili2mind

# 克隆代码
git clone https://github.com/your-username/bili2mind.git .

# 创建环境变量文件
cat > .env << EOF
LLM_PROVIDER=deepseek
LLM_API_KEY=your_api_key_here
LLM_BASE_URL=https://api.deepseek.com
LLM_MODEL=deepseek-chat
EOF

# 启动服务
docker-compose up -d --build

# 查看日志
docker-compose logs -f
```

### 3.6 配置 Nginx 反向代理（可选）

```bash
# 安装 Nginx
sudo apt install nginx -y

# 创建配置
sudo cat > /etc/nginx/sites-available/bili2mind << 'EOF'
server {
    listen 80;
    server_name your-domain.com;

    client_max_body_size 100M;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# 启用配置
sudo ln -s /etc/nginx/sites-available/bili2mind /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 3.7 配置 HTTPS（推荐）

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx -y

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo systemctl enable certbot.timer
```

---

## 方案四：Kubernetes 部署

### 4.1 创建 Kubernetes 配置

#### backend-deployment.yaml

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: bili2mind-backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: bili2mind-backend
  template:
    metadata:
      labels:
        app: bili2mind-backend
    spec:
      containers:
      - name: backend
        image: your-registry/bili2mind-backend:latest
        ports:
        - containerPort: 8000
        envFrom:
        - configMapRef:
            name: bili2mind-config
        - secretRef:
            name: bili2mind-secrets
        resources:
          requests:
            memory: "2Gi"
            cpu: "1000m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        volumeMounts:
        - name: output
          mountPath: /app/output
      volumes:
      - name: output
        persistentVolumeClaim:
          claimName: bili2mind-output-pvc
```

#### frontend-deployment.yaml

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: bili2mind-frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: bili2mind-frontend
  template:
    metadata:
      labels:
        app: bili2mind-frontend
    spec:
      containers:
      - name: frontend
        image: your-registry/bili2mind-frontend:latest
        ports:
        - containerPort: 80
```

### 4.2 部署到集群

```bash
# 创建命名空间
kubectl create namespace bili2mind

# 应用配置
kubectl apply -f k8s/

# 查看状态
kubectl get pods -n bili2mind
```

---

## 云服务商推荐

### 国内云服务商

| 服务商 | 推荐产品 | 月费用 | 优势 |
|--------|----------|--------|------|
| 阿里云 | ECS + OSS | ¥100-200 | 稳定性高，生态完善 |
| 腾讯云 | CVM + COS | ¥80-150 | 价格实惠，新人优惠多 |
| 华为云 | ECS + OBS | ¥90-180 | 政企首选 |
| UCloud | 云主机 | ¥60-120 | 性价比高 |

### 海外云服务商

| 服务商 | 推荐产品 | 月费用 | 优势 |
|--------|----------|--------|------|
| AWS | EC2 + S3 | $20-50 | 全球部署，功能最全 |
| DigitalOcean | Droplet | $12-24 | 简单易用，性价比高 |
| Vultr | Cloud Compute | $10-20 | 按小时计费 |
| Linode | Linode | $10-20 | 性能稳定 |

### PaaS 平台（推荐新手）

| 平台 | 免费额度 | 适合场景 |
|------|----------|----------|
| Railway | $5/月 | 快速部署，自动扩展 |
| Render | 750小时/月 | 免费额度大 |
| Zeabur | $5/月 | 国内访问快 |
| Fly.io | 3个共享 CPU VM | 边缘部署 |

---

## 常见问题

### Q1: Whisper 模型下载慢怎么办？

```bash
# 预下载模型到本地
docker run -it --rm -v whisper-cache:/root/.cache python:3.12-slim bash
pip install faster-whisper
python -c "from faster_whisper import WhisperModel; WhisperModel('base')"
```

### Q2: 内存不足怎么办？

```bash
# 添加 Swap
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Q3: 如何查看日志？

```bash
# Docker Compose
docker-compose logs -f backend

# Kubernetes
kubectl logs -f deployment/bili2mind-backend -n bili2mind
```

### Q4: 如何更新应用？

```bash
# Docker Compose
git pull
docker-compose down
docker-compose up -d --build

# Kubernetes
kubectl set image deployment/bili2mind-backend backend=your-registry/bili2mind-backend:new-tag
```

### Q5: 如何备份数据？

```bash
# 备份 output 目录
tar -czf backup-$(date +%Y%m%d).tar.gz output/

# 定时备份（crontab）
0 2 * * * cd /opt/bili2mind && tar -czf /backup/bili2mind-$(date +\%Y\%m\%d).tar.gz output/
```

---

## 技术支持

如有问题，请提交 Issue 或联系维护者。
