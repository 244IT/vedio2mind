# Vue 开发规范 (Vue Guide)

## 1. 目录结构 (Directory Structure)

```
src/
├── api/                # API 请求模块
├── assets/             # 静态资源 (图片, 字体)
├── components/         # 通用组件
│   ├── common/         # 全局通用组件
│   └── business/       # 业务通用组件
├── layouts/            # 布局组件
├── router/             # 路由配置
├── store/              # 状态管理 (Vuex/Pinia)
├── styles/             # 全局样式
├── utils/              # 工具函数
├── views/              # 页面组件 (路由对应页面)
├── App.vue             # 根组件
└── main.js             # 入口文件
```

## 2. 组件规范 (Component Standards)

### 2.1 命名
*   **文件名**: 使用 PascalCase，例如 `MyComponent.vue`。
*   **组件名**: 在组件内部 `name` 选项中使用 PascalCase。
*   **引用**: 在模板中使用 kebab-case，例如 `<my-component />`。

### 2.2 Props
*   **定义**: 必须详细定义 Props，包括类型、默认值，必要时添加验证器。
    ```javascript
    props: {
      userId: {
        type: Number,
        required: true
      },
      status: {
        type: String,
        default: 'active',
        validator: value => ['active', 'inactive'].includes(value)
      }
    }
    ```

### 2.3 数据
*   **data**: 必须是一个函数，返回对象。

### 2.4 指令顺序
1.  定义 (is)
2.  列表渲染 (v-for)
3.  条件渲染 (v-if, v-show)
4.  渲染修饰符 (v-pre, v-once)
5.  全局感知 (id)
6.  唯一的特性 (ref, key)
7.  双向绑定 (v-model)
8.  其它特性
9.  事件 (v-on)
10. 内容 (v-html, v-text)

## 3. 状态管理 (State Management)

*   **单一状态树**: 保持状态集中管理。
*   **模块化**: 按业务领域拆分 Store 模块。
*   **Getters**: 仅用于派生状态，不进行副作用操作。
*   **Actions**: 处理异步操作和复杂业务逻辑。
*   **Mutations**: 仅用于同步修改状态。

## 4. 最佳实践 (Best Practices)

*   **避免 `v-if` 和 `v-for` 同时使用**: 将列表过滤逻辑移至计算属性。
*   **组件销毁清理**: 在 `beforeDestroy` (Vue 2) 或 `beforeUnmount` (Vue 3) 中清理定时器、事件监听器等。
*   **使用 Key**: `v-for` 循环必须提供唯一的 `key`。
*   **scoped 样式**: 组件样式默认添加 `scoped` 属性，避免污染全局。
