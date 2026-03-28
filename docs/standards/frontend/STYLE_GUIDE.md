# 前端样式规范 (Frontend Style Guide)

## 1. 预处理器与工具

*   **CSS 预处理器**: 推荐使用 **SCSS** (Sass)。
*   **CSS 框架**: 推荐使用 **Tailwind CSS** 以提高开发效率和样式一致性。
*   **命名约定**:
    *   如果不使用 CSS Modules 或 Tailwind，推荐使用 **BEM (Block Element Modifier)** 命名法。
    *   如果使用 CSS Modules，可以使用 camelCase 命名类名。

## 2. BEM 命名规范

格式: `block__element--modifier`

*   **Block**: 块，独立的实体，例如 `menu`, `button`。
*   **Element**: 元素，块的一部分，例如 `menu__item`, `button__icon`。
*   **Modifier**: 修饰符，状态或外观变化，例如 `menu__item--active`, `button--primary`。

```html
<div class="card">
  <div class="card__header">
    <h2 class="card__title">Title</h2>
  </div>
  <div class="card__body card__body--padded">
    Content
  </div>
</div>
```

## 3. Tailwind CSS 使用规范

*   **工具类优先**: 尽量使用 Tailwind 提供的工具类，避免手写 CSS。
*   **抽取组件**: 当工具类组合重复出现时，使用 `@apply` 抽取为组件类，或封装为 Vue/React 组件。
*   **排序**: 建议安装 Prettier 插件 `prettier-plugin-tailwindcss` 自动排序类名。

## 4. CSS 编写顺序

1.  Positioning (position, top, left, z-index)
2.  Box Model (display, float, width, height, margin, padding)
3.  Typography (font, line-height, color, text-align)
4.  Visual (background, border, box-shadow, opacity)
5.  Misc (cursor, overflow, animation)

## 5. 响应式设计

*   **Mobile First**: 优先编写移动端样式，使用 `min-width` 媒体查询覆盖桌面端样式。
*   **断点**: 统一使用框架定义的断点 (如 Tailwind 默认断点)。
