# 浏览器执行工具 - Browser Execution Tool

> 在用户浏览器中执行 API 请求,自动携带 HttpOnly Cookie 认证

## 🌐 智能体 HTML 文件路径

**重要**: 智能体生成的 HTML 文件托管路径:

```
https://{{域名}}/api/computer/static/{{会话id}}/{{文件名}}.html?t={{时间戳}}
```

**示例**:
```
https://testagent.xspaceagi.com/api/computer/static/session-abc123/workflow-manager.html?t=1769068159035
```

**参数说明**:
- `{{域名}}`: Nuwax 平台域名 (如 testagent.xspaceagi.com)
- `{{会话id}}`: 智能体会话 ID
- `{{文件名}}`: HTML 文件名 (如 workflow-manager.html)
- `{{时间戳}}**: 防缓存时间戳

## 🤖 智能体浏览器工具 (MCP)

**重要**: 智能体使用 **Chrome DevTools MCP** 工具来操作浏览器

**MCP 文档**: https://github.com/ChromeDevTools/chrome-devtools-mcp

**常用 MCP 工具**:
- `browser_navigate` - 导航到 URL
- `browser_screenshot` - 截图
- `browser_execute` - 执行 JavaScript
- `browser_read_page` - 读取页面内容

**访问方式**: 智能体通过 MCP 工具在浏览器中打开 URL,自动携带登录 Cookie

## 🎯 使用场景

当智能体需要在 Nuwax 平台中调用需要登录认证的 API 时:
- 创建/更新工作流
- 添加节点
- 执行测试运行
- 其他需要认证的操作

## 📦 HTML 执行模板

智能体生成以下 HTML,用户在已登录的 Nuwax 页面中打开,自动携带 Cookie 执行 API 请求:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nuwax API Executor</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      max-width: 800px;
      margin: 50px auto;
      padding: 20px;
      background: #f5f5f5;
    }
    .container {
      background: white;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    h1 { color: #333; margin-bottom: 8px; }
    .subtitle { color: #666; font-size: 14px; margin-bottom: 24px; }
    .status {
      padding: 12px;
      border-radius: 6px;
      margin-bottom: 16px;
      font-weight: 500;
    }
    .status.pending { background: #fff3cd; color: #856404; }
    .status.success { background: #d4edda; color: #155724; }
    .status.error { background: #f8d7da; color: #721c24; }
    pre {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 4px;
      padding: 16px;
      overflow-x: auto;
      font-size: 13px;
      line-height: 1.5;
    }
    .copy-btn {
      background: #007bff;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      margin-top: 8px;
    }
    .copy-btn:hover { background: #0056b3; }
    .step {
      margin-bottom: 12px;
      padding: 12px;
      background: #f8f9fa;
      border-left: 3px solid #007bff;
      border-radius: 4px;
    }
    .step-name { font-weight: 600; color: #333; }
    .step-desc { font-size: 13px; color: #666; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🚀 Nuwax API 执行器</h1>
    <p class="subtitle">自动携带登录 Cookie 执行 API 请求</p>

    <div id="status" class="status pending">
      ⏳ 正在初始化...
    </div>

    <div id="steps"></div>

    <div id="result" style="display:none;">
      <h3>📋 执行结果</h3>
      <pre id="result-content"></pre>
      <button class="copy-btn" onclick="copyResult()">复制结果</button>
    </div>
  </div>

  <script>
    // ========== 配置区域 (由智能体动态生成) ==========
    const API_CONFIG = {
      baseURL: window.location.origin, // 自动获取当前域名
      requests: [
        // 智能体将在此处插入 API 请求配置
        // 示例:
        // {
        //   name: "创建工作流",
        //   description: "创建新的测试工作流",
        //   url: "/api/workflow/add",
        //   method: "POST",
        //   body: { spaceId: 1, name: "测试", description: "描述" }
        // }
      ]
    };

    // ========== 执行引擎 ==========
    const statusEl = document.getElementById('status');
    const stepsEl = document.getElementById('steps');
    const resultEl = document.getElementById('result');
    const resultContentEl = document.getElementById('result-content');

    const results = [];

    async function executeRequests() {
      if (API_CONFIG.requests.length === 0) {
        showError('⚠️ 未配置任何 API 请求,请检查智能体生成的配置');
        return;
      }

      statusEl.textContent = '🔄 正在执行 API 请求...';
      statusEl.className = 'status pending';

      for (let i = 0; i < API_CONFIG.requests.length; i++) {
        const req = API_CONFIG.requests[i];
        const stepId = `step-${i}`;

        // 添加步骤显示
        addStep(stepId, req.name, req.description, 'pending');

        try {
          const response = await fetch(
            API_CONFIG.baseURL + req.url,
            {
              method: req.method,
              headers: {
                'Content-Type': 'application/json'
              },
              body: req.body ? JSON.stringify(req.body) : null,
              credentials: 'include' // 关键: 携带 Cookie
            }
          );

          const data = await response.json();

          if (data.code === 200 || response.ok) {
            updateStep(stepId, 'success');
            results.push({
              step: req.name,
              status: 'success',
              data: data
            });
          } else {
            updateStep(stepId, 'error', data.message || '请求失败');
            results.push({
              step: req.name,
              status: 'error',
              data: data
            });
            // 继续执行,不中断
          }
        } catch (error) {
          updateStep(stepId, 'error', error.message);
          results.push({
            step: req.name,
            status: 'error',
            error: error.message
          });
        }
      }

      // 显示最终结果
      showResults();
    }

    function addStep(id, name, description, status) {
      const stepEl = document.createElement('div');
      stepEl.id = id;
      stepEl.className = 'step';
      stepEl.innerHTML = `
        <div class="step-name">${name}</div>
        <div class="step-desc">${description}</div>
        <div class="step-status">${getStatusIcon(status)}</div>
      `;
      stepsEl.appendChild(stepEl);
    }

    function updateStep(id, status, message = '') {
      const stepEl = document.getElementById(id);
      if (stepEl) {
        const statusEl = stepEl.querySelector('.step-status');
        statusEl.innerHTML = `${getStatusIcon(status)} ${message}`;
        stepEl.style.borderLeftColor = status === 'success' ? '#28a745' : '#dc3545';
      }
    }

    function getStatusIcon(status) {
      const icons = {
        pending: '⏳',
        success: '✅',
        error: '❌'
      };
      return icons[status] || '⏳';
    }

    function showResults() {
      const successCount = results.filter(r => r.status === 'success').length;
      const errorCount = results.filter(r => r.status === 'error').length;

      if (errorCount === 0) {
        statusEl.textContent = `✅ 全部完成! 成功: ${successCount}`;
        statusEl.className = 'status success';
      } else {
        statusEl.textContent = `⚠️ 部分完成! 成功: ${successCount}, 失败: ${errorCount}`;
        statusEl.className = 'status error';
      }

      resultContentEl.textContent = JSON.stringify(results, null, 2);
      resultEl.style.display = 'block';
    }

    function showError(message) {
      statusEl.textContent = message;
      statusEl.className = 'status error';
    }

    function copyResult() {
      const text = resultContentEl.textContent;
      navigator.clipboard.writeText(text).then(() => {
        alert('✅ 结果已复制到剪贴板');
      });
    }

    // ========== 自动执行 ==========
    window.addEventListener('DOMContentLoaded', () => {
      // 延迟执行,让用户看到初始化状态
      setTimeout(executeRequests, 500);
    });
  </script>
</body>
</html>
```

## 🔄 智能体使用流程 (完整版)

### Step 0: 智能体保存 HTML 文件

智能体将生成的 HTML 保存到静态文件路径:

```javascript
// 智能体端操作
const htmlContent = generateHTML(); // 生成的 HTML 内容
const filename = `workflow-${Date.now()}.html`;
const savePath = `/api/computer/static/${sessionId}/${filename}`;

// 保存文件 (使用智能体的文件保存能力)
await saveFile(savePath, htmlContent);

// 生成访问 URL
const accessUrl = `https://${domain}${savePath}?t=${Date.now()}`;
```

### Step 1: 智能体使用 MCP 工具打开浏览器

```javascript
// 智能体使用 Chrome DevTools MCP 工具
// 1. 保存 HTML 文件
const htmlContent = generateHTML();
const savePath = `/api/computer/static/${sessionId}/workflow-${timestamp}.html`;
await saveFile(savePath, htmlContent);

// 2. 使用 MCP 导航到 URL
const accessUrl = `https://${domain}${savePath}?t=${timestamp}`;
await mcp.call('browser_navigate', { url: accessUrl });

// 3. 等待页面加载和执行
await sleep(3000);

// 4. 读取页面内容 (执行结果)
const pageContent = await mcp.call('browser_read_page', {});
const result = JSON.parse(pageContent);

// 5. 使用返回的 workflowId
console.log('工作流创建成功:', result.workflowId);
```

**关键优势**:
- ✅ 智能体完全自动化,无需用户介入
- ✅ 浏览器在智能体环境中打开
- ✅ 自动携带该环境的登录 Cookie (HttpOnly)
- ✅ HTML 自动执行并返回结果
- ✅ 智能体读取结果继续后续操作

### Step 2: HTML 自动执行 API 请求

智能体根据需求修改 `API_CONFIG.requests` 数组:

```javascript
const API_CONFIG = {
  baseURL: window.location.origin,
  requests: [
    {
      name: "创建工作流",
      description: "创建名为'智能客服'的工作流",
      url: "/api/workflow/add",
      method: "POST",
      body: {
        spaceId: 123, // 使用用户提供的工作空间 ID
        name: "智能客服",
        description: "自动生成的客服工作流",
        icon: "https://example.com/icon.png"
      }
    },
    {
      name: "添加 LLM 节点",
      description: "在工作流中添加 LLM 节点",
      url: "/api/workflow/node/add",
      method: "POST",
      body: {
        workflowId: "{{PREV_WORKFLOW_ID}}", // 使用上一步返回的 ID
        type: "LLM",
        name: "AI 回复",
        extension: { x: 100, y: 100 }
      }
    }
  ]
};
```

### Step 2: 智能体生成 HTML 文件

智能体将 HTML 代码保存到智能体静态文件路径:

```
保存路径: /api/computer/static/{{会话id}}/workflow-{{时间戳}}.html
访问 URL: https://{{域名}}/api/computer/static/{{会话id}}/workflow-{{时间戳}}.html?t={{时间戳}}
```

### Step 3: 智能体输出访问链接

在会话中输出:

```
✅ 工作流部署工具已生成!

🔗 点击下方链接打开部署工具:
https://testagent.xspaceagi.com/api/computer/static/session-abc123/workflow-1769068159035.html?t=1769068159035

⚠️ 请确保在已登录状态下打开,执行完成后请将结果返回给我。
```

### Step 4: 用户执行并返回结果

1. 用户保存 HTML 并在 Nuwax 网站打开
2. 页面自动携带 Cookie 执行所有 API 请求
3. 用户点击"复制结果"按钮
4. 将结果粘贴回会话

### Step 4: 智能体解析结果继续执行

智能体解析返回的结果:
- 获取创建的 workflowId
- 获取节点的真实 ID
- 使用这些 ID 继续后续操作

## 💡 高级特性

### 动态引用上一步结果

智能体可以使用占位符引用上一步的返回值:

```javascript
{
  name: "添加节点",
  description: "添加第一个 LLM 节点",
  url: "/api/workflow/node/add",
  method: "POST",
  body: {
    workflowId: "{{results[0].data.data.id}}", // 引用第一步返回的 ID
    type: "LLM"
  }
}
```

### 错误处理

- 单个请求失败不会中断后续执行
- 每个步骤显示独立的状态
- 最终结果包含所有步骤的详细信息

### 安全性

- 使用 `credentials: 'include'` 自动携带 HttpOnly Cookie
- 不需要在代码中暴露任何认证信息
- 浏览器同源策略保护

## 📝 完整示例

### 示例 1: 创建简单对话工作流

```javascript
const API_CONFIG = {
  baseURL: window.location.origin,
  requests: [
    {
      name: "创建工作流",
      description: "创建'简单对话'工作流",
      url: "/api/workflow/add",
      method: "POST",
      body: {
        spaceId: 123, // 使用用户提供的工作空间 ID
        name: "简单对话",
        description: "基础 AI 问答工作流",
        icon: ""
      }
    },
    {
      name: "获取工作流详情",
      description: "获取 Start/End 节点 ID",
      url: "/api/workflow/details",
      method: "GET",
      params: { id: "{{PREV_WORKFLOW_ID}}" } // 使用上一步返回的工作流 ID
    },
    {
      name: "添加 LLM 节点",
      description: "添加 AI 回复节点",
      url: "/api/workflow/node/add",
      method: "POST",
      body: {
        workflowId: "{{PREV_WORKFLOW_ID}}",
        type: "LLM",
        name: "AI 回复",
        extension: { x: 300, y: 100 }
      }
    }
  ]
};
```

### 示例 2: 查询已存在的工作流

```javascript
// 直接查询工作流 (类似 https://testagent.xspaceagi.com/api/workflow/1244)
const response = await fetch(`${CONFIG.baseURL}/api/workflow/1244`, {
  credentials: 'include'
});

const data = await response.json();
console.log(data.data); // 包含 startNode, endNode, nodes 等完整信息
```

## 🔗 与 SKILL.md 的集成

在 `SKILL.md` 的 Step 4 中添加此方案说明:

```markdown
### Step 4: API 执行方案

由于智能体运行环境无登录状态,需要以下方案之一:

**方案 A: 浏览器执行工具 (推荐)**
1. 智能体生成包含 API 请求配置的 HTML
2. 用户在 Nuwax 网站打开 HTML,自动携带 Cookie 执行
3. 用户将结果返回给智能体
4. 详细说明见: `references/browser-execution.md`

**方案 B: 控制台脚本**
1. 智能体生成 JavaScript 代码
2. 用户在浏览器 Console 执行
3. 将结果复制返回
```

## 🎯 最佳实践

1. **批量请求**: 将相关的 API 调用放在一个 HTML 中执行
2. **清晰命名**: 每个步骤要有清晰的 name 和 description
3. **错误提示**: 提供详细的错误信息便于调试
4. **结果验证**: 检查每个响应的 code 字段
5. **用户友好**: 在 HTML 中显示执行进度和详细结果
