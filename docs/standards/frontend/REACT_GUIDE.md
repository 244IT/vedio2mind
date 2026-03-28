# React 开发规范 (React Guide)

## 1. 目录结构 (Directory Structure)

```
src/
├── api/                # API 请求模块
├── assets/             # 静态资源
├── components/         # 通用组件
│   ├── Button/         # 组件目录 (包含 index.tsx, styles.css, types.ts)
│   └── Header/
├── contexts/           # React Contexts
├── hooks/              # 自定义 Hooks
├── pages/              # 页面组件
├── services/           # 业务逻辑服务
├── styles/             # 全局样式
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数
├── App.tsx             # 根组件
└── main.tsx            # 入口文件
```

## 2. 组件规范 (Component Standards)

### 2.1 命名
*   **文件名**: 使用 PascalCase，例如 `UserProfile.tsx`。
*   **组件名**: 使用 PascalCase。
*   **Hook**: 使用 camelCase，并以 `use` 开头，例如 `useAuth`。

### 2.2 函数式组件
*   优先使用函数式组件 (Functional Components) 和 Hooks。
*   使用 `React.FC` (TypeScript) 定义组件类型。

### 2.3 Props
*   使用接口 (Interface) 定义 Props 类型。
*   使用解构赋值获取 Props。

```typescript
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ label, onClick, disabled = false }) => {
  return <button onClick={onClick} disabled={disabled}>{label}</button>;
};
```

## 3. Hooks 规范

*   **顶层调用**: 只能在函数组件的最顶层调用 Hook，不要在循环、条件或嵌套函数中调用。
*   **依赖数组**: `useEffect` 和 `useCallback` 等必须正确声明依赖数组，避免闭包陷阱或无限循环。
*   **自定义 Hooks**: 提取可复用的逻辑到自定义 Hooks。

## 4. 状态管理

*   **局部状态**: 使用 `useState` 或 `useReducer`。
*   **全局状态**:
    *   简单场景: 使用 `useContext` + `useReducer`。
    *   复杂场景: 使用 Redux Toolkit, Zustand 或 Recoil。

## 5. 最佳实践

*   **Fragment**: 使用 `<>...</>` 或 `<Fragment>...</Fragment>` 避免多余的 DOM 节点。
*   **Memoization**: 合理使用 `React.memo`, `useMemo`, `useCallback` 避免不必要的重渲染，但不要过度优化。
*   **Key**: 列表渲染必须提供稳定且唯一的 `key`。
