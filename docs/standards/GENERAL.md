# 通用开发原则 (General Development Principles)

## 1. 命名规范 (Naming Conventions)

### 1.1 文件与目录
*   **全部小写**: 所有文件名和目录名应使用小写字母。
*   **连字符分隔**: 使用 `-` 分隔单词 (kebab-case)，例如 `user-profile.js` 而不是 `userProfile.js`。
*   **例外**:
    *   **React 组件**: 使用 PascalCase，例如 `UserProfile.tsx`。
    *   **Vue 组件**: 使用 PascalCase，例如 `UserProfile.vue`。
    *   **类定义文件**: 如果文件仅导出一个类，可以使用 PascalCase。

### 1.2 变量与函数
*   **变量**: 使用 `camelCase` (驼峰命名)，例如 `userData`, `isValid`。
*   **常量**: 使用 `UPPER_SNAKE_CASE` (全大写下划线)，例如 `MAX_RETRY_COUNT`, `API_BASE_URL`。
*   **函数**: 使用 `camelCase`，动词开头，例如 `getUser`, `calculateTotal`, `handleSubmit`。
*   **类/接口/类型**: 使用 `PascalCase` (帕斯卡命名)，例如 `User`, `ApiResponse`, `PaymentMethod`。

## 2. 代码风格 (Code Style)

### 2.1 缩进与格式化
*   **缩进**: 统一使用 **2个空格** (除了 Python 使用 4个空格)。
*   **换行**: 文件末尾保留一个空行。
*   **分号**:
    *   JS/TS: 推荐不使用分号 (Prettier 默认)，除非为了避免歧义。
    *   Python: 不使用分号。
*   **引号**:
    *   JS/TS: 推荐使用单引号 `'` (Prettier 默认)。
    *   Python: 推荐使用双引号 `"` (Black 默认)。

### 2.2 注释
*   **文档注释**: 复杂函数和类必须包含文档注释 (JSDoc / Python Docstring)。
*   **行内注释**: 解释“为什么”而不是“是什么”。
*   **TODO**: 使用 `TODO:` 标记待办事项。

## 3. 最佳实践 (Best Practices)

### 3.1 DRY (Don't Repeat Yourself)
*   避免代码重复，将通用逻辑提取为函数、组件或工具类。

### 3.2 KISS (Keep It Simple, Stupid)
*   保持代码简单易懂，避免过度设计。

### 3.3 单一职责原则 (SRP)
*   每个函数、类或组件应该只做一件事。

### 3.4 错误处理
*   不要忽略异常。
*   捕获具体的异常类型，而不是通用的 Exception。
*   提供有意义的错误信息。
