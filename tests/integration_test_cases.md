# 前后端联调测试用例 (Frontend-Backend Integration Test Cases)

## 测试环境准备 (Test Environment Preparation)
1. **启动后端服务 (Start Backend Server)**
   - 路径: `d:\study\ai\Trae\bili2mind\server\python`
   - 命令: `python -m src.server.api_server`
   - 确认: 服务监听在 `http://0.0.0.0:8000`

2. **启动前端服务 (Start Frontend Server)**
   - 路径: `d:\study\ai\Trae\bili2mind\frontend\react`
   - 命令: `npm run dev`
   - 确认: 浏览器访问 `http://localhost:5173`

---

## 测试用例列表 (Test Cases)

### TC01: 正常图片处理 (Normal Image Processing)
- **目的**: 验证正常输入下的端到端流程。
- **前置条件**: 前后端服务正常运行。
- **步骤**:
  1. 在“图片智能分析”卡片的输入框中输入有效的图片 URL。
     - 示例: `https://images.unsplash.com/photo-1461988320302-91b5b4c68e47?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3`
  2. 点击“开始分析”按钮。
- **预期结果**:
  1. 按钮变为“分析中”状态，显示加载图标。
  2. 约 1 秒后 (后端模拟延迟)，加载状态结束。
  3. 显示绿色成功提示框 "图片处理完成啦！🎉"。
  4. 显示图片预览区域，图片能正常加载。
  5. 显示“AI 分析结果”和“标签”区域，内容不为空。

### TC02: 无效 URL 格式校验 (Invalid URL Validation)
- **目的**: 验证前端对 URL 格式的校验逻辑。
- **步骤**:
  1. 在输入框中输入非 URL 字符串，如 `hello world` 或 `d:/local/file.jpg`。
  2. 点击“开始分析”按钮。
- **预期结果**:
  1. 不发起网络请求 (Network 面板无 POST 请求)。
  2. 界面显示红色错误提示: "请输入有效的 URL 地址 (以 http:// 或 https:// 开头)"。

### TC03: 空输入校验 (Empty Input Validation)
- **目的**: 验证前端对空输入的校验。
- **步骤**:
  1. 清空输入框。
  2. 点击“开始分析”按钮。
- **预期结果**:
  1. 不发起网络请求。
  2. 界面显示红色错误提示: "请输入图片地址"。

### TC04: 网络错误/后端未启动 (Network Error / Backend Down)
- **目的**: 验证前端对网络异常的处理。
- **前置条件**: **停止**后端 Python 服务 (Ctrl+C)。
- **步骤**:
  1. 输入有效图片 URL。
  2. 点击“开始分析”按钮。
- **预期结果**:
  1. 按钮显示“分析中”一段时间 (直到超时或连接被拒绝)。
  2. 界面显示红色错误提示，内容包含 "Network Error" 或 "请求失败，请检查网络或后端服务"。
  3. 能够再次点击按钮重试。

### TC05: 跨域配置验证 (CORS Verification)
- **目的**: 验证 CORS 配置是否正确允许跨域请求。
- **步骤**:
  1. 打开浏览器开发者工具 (F12) -> Network 标签页。
  2. 输入有效 URL 并点击分析。
  3. 观察请求列表。
- **预期结果**:
  1. 可能会看到一个 `OPTIONS` 预检请求 (Preflight)，状态码 200 或 204。
  2. 紧接着是 `POST` 请求，状态码 200。
  3. 响应头 (Response Headers) 中包含 `Access-Control-Allow-Origin: *` (或具体域名)。
  4. 如果配置错误，浏览器控制台 (Console) 会报 CORS 红色错误。

---

## 自动化测试脚本 (Optional: Automated Test Script)
可以在 `d:\study\ai\Trae\bili2mind\frontend\react\src\api\image.test.ts` 中添加单元测试 (需配置 Jest/Vitest 环境)。

```typescript
// 示例代码 (需配合测试框架)
import { processImage } from './image';

test('processImage sends correct POST request', async () => {
  const mockData = { url: 'http://example.com/test.jpg' };
  // Mock axios...
  // await processImage(mockData);
  // expect(axios.post).toHaveBeenCalledWith('/api/process-image', { data: mockData });
});
```
