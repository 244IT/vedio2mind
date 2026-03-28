# 🚀 Bili2Mind 极速上线指南 (零成本版)

本指南将帮助您在 **10分钟内** 将 Bili2Mind 部署到公网，实现 **前端 (Vercel)** + **后端 (本地电脑 + Cloudflare Tunnel)** 的混合架构。

## 架构图

```mermaid
graph LR
    User[用户] --> Vercel[前端 (Vercel)]
    User --> CFT[Cloudflare Tunnel]
    CFT --> Local[本地后端 (FastAPI)]
```

## ✅ 准备工作

*   已安装 Node.js 和 Git。
*   拥有 GitHub 账号。
*   拥有 Vercel 账号 (使用 GitHub 登录)。

---

## 步骤 1: 启动后端隧道 (本地)

我们使用 Cloudflare Tunnel 将您本地运行的后端接口暴露给公网。

1.  **启动后端服务**:
    打开一个新的终端窗口，运行：
    ```powershell
    # 进入后端目录
    cd server/python
    # 启动 FastAPI (确保虚拟环境已激活)
    python run.py
    ```

2.  **启动隧道**:
    打开 **第二个** 终端窗口 (项目根目录)，运行我们准备好的脚本：
    ```powershell
    .\start-tunnel.ps1
    ```
    *脚本会自动下载 `cloudflared` 并启动。*

3.  **获取公网 URL**:
    脚本运行后，会在终端显示类似以下的日志：
    ```
    ... https://random-name-xyz.trycloudflare.com ...
    ```
    👉 **复制这个 URL** (例如 `https://funny-cat-88.trycloudflare.com`)，这就是您的 **后端 API 地址**。

---

## 步骤 2: 部署前端 (Vercel)

我们将前端静态资源托管在 Vercel 上，并配置它连接到您的本地隧道。

1.  **推送代码到 GitHub**:
    如果尚未提交代码，请先提交：
    ```bash
    git add .
    git commit -m "Deploy: Add vercel config and tunnel script"
    git push
    ```

2.  **在 Vercel 导入项目**:
    *   访问 [Vercel Dashboard](https://vercel.com/new)。
    *   点击 **"Import"** 导入您的 `bili2mind` 仓库。
    *   **Framework Preset** 选择 `Vite`。
    *   **Root Directory** (根目录) 点击 `Edit`，选择 `frontend/react`。

3.  **配置环境变量 (关键!)**:
    在 **Environment Variables** 区域，添加以下变量：
    *   **Key**: `VITE_API_URL`
    *   **Value**: 刚才复制的 Cloudflare Tunnel URL (例如 `https://funny-cat-88.trycloudflare.com`)
    *   点击 **Add**。

4.  **点击 Deploy**:
    等待约 1 分钟，部署完成后，您将获得一个 `https://bili2mind-xyz.vercel.app` 的前端域名。

---

## 🎉 成功！

现在，您的项目已经上线：
*   **前端**: 全球可访问，速度极快 (Vercel CDN)。
*   **后端**: 使用您本地电脑的强大算力 (无需昂贵的 GPU 服务器)。

### 💡 常见问题与维护

| 问题 | 解决方案 |
| :--- | :--- |
| **后端挂了怎么办？** | 您的电脑必须保持开机并运行 `python run.py` 和 `start-tunnel.ps1`。如果电脑休眠，服务将中断。 |
| **隧道 URL 变了？** | 每次重启 `start-tunnel.ps1` 都会生成新 URL。**解决方案**: 在 Vercel 后台更新 `VITE_API_URL` 变量并 Redeploy (或使用 Cloudflare Zero Trust 固定域名，需免费注册账号)。 |
| **CORS 报错？** | 我们已在 `api_server.py` 中配置了允许所有跨域 (`allow_origins=["*"]`)。 |
| **如何固定隧道域名？** | 登录 [Cloudflare Zero Trust](https://one.dash.cloudflare.com/) -> Networks -> Tunnels -> Create Tunnel，安装 Connector 后即可获得永久固定域名。 |

---

### 🔧 进阶：固定域名 (可选)

如果您希望 URL 不变：
1.  注册 Cloudflare 账号并开通 Zero Trust (免费)。
2.  创建 Tunnel，获取 Token。
3.  修改启动命令：`.\cloudflared.exe tunnel run --token <YOUR_TOKEN>`。

---

### 💻 本地开发 vs 生产环境

*   **本地开发**: 前端默认连接 `http://localhost:8000` (当未设置 `VITE_API_URL` 时)。
*   **生产环境**: 前端连接 `VITE_API_URL` 指定的隧道地址。
