# 部署与运维规范 (Deployment & Ops)

## 1. 环境管理 (Environments)

*   **Development (dev)**: 开发环境，用于日常开发和调试。配置宽松，日志详细。
*   **Staging (test/stage)**: 测试环境，尽可能模拟生产环境。用于 QA 测试和预发布验证。
*   **Production (prod)**: 生产环境，面向最终用户。高可用，安全性高，日志精简。

## 2. 容器化 (Docker)

### 2.1 Dockerfile
*   **基础镜像**: 使用官方轻量级镜像 (如 `python:3.10-slim`, `node:18-alpine`)。
*   **分层构建**: 合理安排指令顺序，利用缓存。将变动少的指令 (如安装依赖) 放在前面。
*   **多阶段构建**: 对于编译型语言或需要构建前端资源的场景，使用多阶段构建减小最终镜像体积。
*   **非 root 用户**: 尽量在容器内使用非 root 用户运行应用。

### 2.2 Docker Compose
*   用于本地开发环境编排。
*   定义清晰的服务依赖 (depends_on)。
*   使用 `.env` 文件管理环境变量。

## 3. CI/CD (持续集成/持续部署)

### 3.1 流程
1.  **Code Commit**: 代码推送到 GitHub。
2.  **CI Pipeline**: 触发 CI 流水线。
    *   Lint 检查 (ESLint, Flake8)。
    *   类型检查 (TypeScript, MyPy)。
    *   单元测试 (Jest, Pytest)。
    *   构建 (Build)。
3.  **Docker Build**: CI 通过后，构建 Docker 镜像并推送到镜像仓库。
4.  **CD Pipeline**: 自动或手动触发部署到目标环境。

### 3.2 自动化工具
*   GitHub Actions (推荐)
*   GitLab CI
*   Jenkins

## 4. 配置管理

*   **环境变量**: 敏感信息 (API Key, DB 密码) **绝对不能** 硬编码在代码中。
*   **Dotenv**: 本地开发使用 `.env` 文件。
*   **Secrets**: 生产环境使用平台提供的 Secrets 管理工具 (GitHub Secrets, K8s Secrets)。

## 5. 日志与监控

*   **日志输出**: 应用程序应将日志输出到 `stdout`/`stderr`，由容器运行时收集。
*   **日志级别**: 合理使用 DEBUG, INFO, WARN, ERROR。
*   **健康检查**: 提供 `/health` 或 `/ping` 接口用于健康检查。
