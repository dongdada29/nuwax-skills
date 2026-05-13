# API 集成参考

> Nuwax V3 工作流 API 调用指南

## 核心 API 端点

### 保存工作流（全量）

```
POST /api/workflow/save
Content-Type: application/json

请求体：
{
  "workflowConfig": IgetDetails
}

响应：
{
  "code": "0000",
  "message": "success",
  "data": 1270  // workflowId
}
```

### 获取工作流详情

```
GET /api/workflow/{id}

响应：
{
  "code": "0000",
  "data": IgetDetails
}
```

### 更新工作流基础信息

```
POST /api/workflow/update
Content-Type: application/json

请求体：
{
  "id": 1270,
  "name": "新名称",
  "description": "新描述",
  "icon": "",
  "extension": { "size": 3 }
}
```

### 发布工作流

```
POST /api/workflow/publish
Content-Type: application/json

请求体：
{
  "workflowId": 1270,
  "scope": "SPACE",
  "remark": "发布说明"
}
```

### 验证工作流

```
GET /api/workflow/valid/{id}

响应：
{
  "code": "0000",
  "data": [
    {
      "nodeId": 1003,
      "success": true,
      "messages": []
    }
  ]
}
```

---

## 认证方式

⚠️ **待确认**：认证方式需要跟平台侧确认。

可能的方式：
1. **MCP Token** — 通过 MCP 协议调用时，token 自动传递
2. **Cookie** — 浏览器 session 自动携带
3. **Authorization Header** — `Bearer <token>`

---

## 错误处理

### 成功响应

```json
{
  "code": "0000",
  "message": "success",
  "data": ...
}
```

### 错误响应

```json
{
  "code": "ERROR_CODE",
  "message": "错误描述",
  "data": null
}
```

### 常见错误码

| 错误码 | 含义 | 处理方式 |
|--------|------|----------|
| `0000` | 成功 | - |
| `0001` | 参数错误 | 检查 JSON 结构 |
| `0002` | 无权限 | 检查 spaceId 和认证 |
| `0003` | 不存在 | 检查 workflowId |

---

## 调用流程

```
1. 构建 IgetDetails JSON
2. 包装为 { workflowConfig: IgetDetails }
3. POST /api/workflow/save
4. 解析响应获取 workflowId
5. 返回结果给用户
```

---

## 示例代码

### JavaScript (fetch)

```javascript
const response = await fetch('/api/workflow/save', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    workflowConfig: {
      id: 0,
      spaceId: 752,
      name: '我的工作流',
      description: '描述',
      // ... 其他字段
    }
  })
});

const result = await response.json();
if (result.code === '0000') {
  console.log('工作流 ID:', result.data);
}
```

### cURL

```bash
curl -X POST /api/workflow/save \
  -H "Content-Type: application/json" \
  -d '{
    "workflowConfig": {
      "id": 0,
      "spaceId": 752,
      "name": "我的工作流",
      "description": "描述",
      ...
    }
  }'
```
