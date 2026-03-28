# API 设计规范 (API Design)

## 1. RESTful 原则

### 1.1 资源路径 (URI)
*   使用名词，复数形式。
*   使用 kebab-case。
*   层级结构体现资源关系。

*   `GET /users` - 获取用户列表
*   `POST /users` - 创建用户
*   `GET /users/{id}` - 获取特定用户
*   `PUT /users/{id}` - 全量更新特定用户
*   `PATCH /users/{id}` - 部分更新特定用户
*   `DELETE /users/{id}` - 删除特定用户
*   `GET /users/{id}/orders` - 获取特定用户的订单

### 1.2 HTTP 方法
*   **GET**: 获取资源 (安全, 幂等)。
*   **POST**: 创建资源 (不幂等)。
*   **PUT**: 更新资源 (全量, 幂等)。
*   **PATCH**: 更新资源 (部分, 幂等)。
*   **DELETE**: 删除资源 (幂等)。

### 1.3 状态码
*   **200 OK**: 成功。
*   **201 Created**: 创建成功。
*   **204 No Content**: 删除成功或无返回内容的成功。
*   **400 Bad Request**: 客户端请求错误 (参数校验失败)。
*   **401 Unauthorized**: 未认证 (未登录)。
*   **403 Forbidden**: 无权限 (已登录但无权访问)。
*   **404 Not Found**: 资源不存在。
*   **500 Internal Server Error**: 服务器内部错误。

## 2. 请求与响应格式

### 2.1 JSON
所有请求和响应体默认使用 JSON 格式 (`Content-Type: application/json`)。

### 2.2 统一响应结构
建议采用统一的响应封套，以便前端统一处理。

```json
{
  "code": 200,          // 业务状态码，200 表示成功
  "message": "success", // 提示信息
  "data": { ... }       // 实际数据
}
```

或者发生错误时：

```json
{
  "code": 4001,
  "message": "Invalid email format",
  "data": null
}
```

### 2.3 分页
对于列表接口，应支持分页。

**请求参数**:
*   `page`: 页码 (从 1 开始)
*   `page_size` / `limit`: 每页数量

**响应结构**:
```json
{
  "code": 200,
  "data": {
    "items": [ ... ],
    "pagination": {
      "total": 100,
      "page": 1,
      "page_size": 20,
      "total_pages": 5
    }
  }
}
```

## 3. 版本控制

*   **URL 版本化**: 在 URL 中包含版本号。
    *   `/api/v1/users`
    *   `/api/v2/users`

## 4. 安全性

*   **HTTPS**: 生产环境强制使用 HTTPS。
*   **Authentication**: 使用 Bearer Token (JWT) 进行认证，放在 Authorization Header 中。
    *   `Authorization: Bearer <token>`
*   **Rate Limiting**: 对 API 进行速率限制，防止滥用。
