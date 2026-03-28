# Git 协作规范 (Git Workflow)

## 1. 分支管理 (Branching Strategy)

本项目采用简化版的 **Git Flow** 模式。

### 1.1 主要分支
*   `main`: 主分支，存放随时可部署的稳定代码。**严禁直接 Push**。
*   `develop`: 开发分支，集成了最新的开发特性。

### 1.2 辅助分支
*   `feature/*`: 功能分支，从 `develop` 检出，完成后合并回 `develop`。
    *   命名: `feature/user-login`, `feature/video-upload`
*   `fix/*` 或 `bugfix/*`: 修复分支，从 `develop` 检出，修复后合并回 `develop`。
    *   命名: `fix/login-error`, `bugfix/upload-timeout`
*   `hotfix/*`: 紧急修复分支，从 `main` 检出，修复后合并回 `main` 和 `develop`。
    *   命名: `hotfix/prod-crash-v1.0.1`

## 2. 提交规范 (Commit Convention)

遵循 **Conventional Commits** 规范。

### 2.1 格式
```
<type>(<scope>): <subject>
```

### 2.2 Type 类型
*   `feat`: 新功能 (feature)
*   `fix`: 修补 bug
*   `docs`: 文档 (documentation)
*   `style`: 格式 (不影响代码运行的变动)
*   `refactor`: 重构 (即不是新增功能，也不是修改bug的代码变动)
*   `perf`: 性能优化
*   `test`: 增加测试
*   `chore`: 构建过程或辅助工具的变动
*   `revert`: 回滚

### 2.3 示例
*   `feat(auth): add google login support`
*   `fix(upload): resolve timeout issue for large files`
*   `docs(readme): update installation guide`
*   `refactor(utils): simplify date formatting logic`

## 3. Pull Request (PR) 流程

1.  **创建 PR**: 提交代码后，在 GitHub/GitLab 创建 Pull Request。
2.  **描述**: 清晰描述变更内容、关联的 Issue 编号。
3.  **Code Review**: 至少需要 1 名其他开发者进行 Review。
4.  **CI 检查**: 确保所有自动化测试通过。
5.  **合并**: Review 通过且 CI 成功后，Squash Merge 到目标分支。

## 4. 版本号管理 (Versioning)

遵循 **Semantic Versioning 2.0.0** (语义化版本)。

格式: `Major.Minor.Patch` (主版本号.次版本号.修订号)

*   **Major**: 做了不兼容的 API 修改。
*   **Minor**: 做了向下兼容的功能性新增。
*   **Patch**: 做了向下兼容的问题修正。
