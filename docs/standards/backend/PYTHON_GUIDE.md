# Python 开发规范 (Python Guide)

## 1. 代码风格 (Code Style)

遵循 **PEP 8** 规范。

### 1.1 格式化
*   **缩进**: 使用 **4个空格**。
*   **行宽**: 限制在 88 (Black默认) 或 79 (PEP8) 字符以内。
*   **工具**: 强制使用 **Black** 进行代码格式化，使用 **isort** 进行导入排序。

### 1.2 命名
*   **变量/函数/方法**: `snake_case` (全小写下划线)，例如 `user_name`, `calculate_total`.
*   **类**: `PascalCase`，例如 `UserProfile`.
*   **常量**: `UPPER_SNAKE_CASE`，例如 `MAX_RETRIES`.
*   **私有成员**: 以 `_` 开头，例如 `_internal_helper`.

## 2. 类型提示 (Type Hints)

*   **强制要求**: 新代码必须包含类型提示 (Python 3.10+)。
*   **工具**: 使用 `mypy` 进行静态类型检查。

```python
def greeting(name: str) -> str:
    return 'Hello ' + name

from typing import List, Optional

def process_items(items: List[int], limit: Optional[int] = None) -> None:
    pass
```

## 3. FastAPI / MCP 开发规范

### 3.1 Pydantic 模型
*   使用 Pydantic 模型定义请求体和响应体。
*   模型命名应以 `Model`, `Schema`, `Request`, `Response` 等后缀结尾以区分。

```python
from pydantic import BaseModel

class UserCreateRequest(BaseModel):
    username: str
    email: str
    password: str
```

### 3.2 依赖注入
*   充分利用 FastAPI 的 `Depends` 进行依赖注入 (数据库会话, 当前用户等)。

### 3.3 异步编程
*   IO 密集型操作 (数据库查询, HTTP 请求) 必须使用 `async def` 和 `await`。
*   CPU 密集型操作应避免阻塞 Event Loop，可放入线程池执行。

## 4. 错误处理

*   使用 `try-except` 捕获特定异常。
*   API 异常统一抛出 `HTTPException`。

```python
from fastapi import HTTPException

if not user:
    raise HTTPException(status_code=404, detail="User not found")
```

## 5. 测试

*   使用 **pytest** 作为测试框架。
*   测试文件命名: `test_*.py` 或 `*_test.py`。
*   包含单元测试和集成测试。
