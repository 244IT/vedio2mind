# Node.js 开发规范 (Node.js Guide)

## 1. 语言与环境

*   **语言**: 推荐使用 **TypeScript**。
*   **版本**: Node.js LTS 版本 (当前建议 v18+ 或 v20+)。

## 2. 代码风格

### 2.1 格式化
*   遵循通用开发规范 (2空格缩进, 单引号, 无分号)。
*   使用 **ESLint** + **Prettier** 自动格式化。

### 2.2 命名
*   **文件名**: kebab-case。
*   **变量/函数**: camelCase。
*   **类**: PascalCase。

## 3. TypeScript 规范

*   **Strict Mode**: 在 `tsconfig.json` 中启用 `"strict": true`。
*   **避免 `any`**: 尽量避免使用 `any` 类型，使用 `unknown` 代替不确定的类型，或定义明确的 Interface/Type。
*   **Interface vs Type**: 优先使用 `interface` 定义对象结构，使用 `type` 定义联合类型或别名。

## 4. 异步编程

*   **Async/Await**: 优先使用 `async/await` 处理异步操作，避免回调地狱。
*   **Promise**: 了解 Promise 原理，正确处理 `Promise.all` 等并发场景。

```typescript
// Good
async function getUserData(id: string): Promise<User> {
  try {
    const user = await db.findUser(id);
    return user;
  } catch (error) {
    logger.error('Error fetching user', error);
    throw error;
  }
}
```

## 5. 错误处理

*   **全局错误处理**: 在 Express/Koa/NestJS 中配置全局错误处理中间件。
*   **自定义错误类**: 继承 `Error` 类创建业务相关的错误类型 (e.g., `ValidationError`, `NotFoundError`)。
*   **不要吞掉错误**: catch 后如果不处理，应该继续 throw 或 log。

## 6. 项目结构 (Express 示例)

```
src/
├── config/             # 配置文件
├── controllers/        # 控制器 (处理请求参数, 调用 Service)
├── middlewares/        # 中间件 (Auth, Logging, Error)
├── models/             # 数据模型 (ORM 定义)
├── routes/             # 路由定义
├── services/           # 业务逻辑服务
├── utils/              # 工具函数
├── types/              # 类型定义
├── app.ts              # App 初始化
└── server.ts           # 启动入口
```
