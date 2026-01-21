# API 集成参考 - API Integration (V3)

> V3 版本采用**全量更新**机制。工作流的单一事实来源是前端画布/数据结构，保存时将完整配置发送给后端。

## 核心流程

1. **创建工作流**: 获取 `workflowId`
2. **构建完整配置**: 在内存中生成完整的 `WorkflowDataV3` 结构
3. **全量保存**: 调用保存接口一次性提交所有节点、边和配置

---

## 1. 创建工作流

**接口**: `POST /api/workflow/add`

**参数**:

```typescript
interface AddWorkflowParams {
  spaceId: number; // 空间 ID
  name: string; // 工作流名称
  description: string; // 工作流描述
  icon: string; // 图标 URL
}
```

**返回**: 创建成功后返回工作流 ID。

---

## 2. 全量保存/更新 (核心接口)

**接口**: `POST /api/workflow/save`

**说明**: V3 版本不建议使用单独的节点添加/更新接口，而是推荐构建完整的配置后一次性保存。

**参数**:

```typescript
interface ISaveWorkflowParams {
  workflowConfig: IgetDetails;
}

interface IgetDetails {
  id: number; // 工作流 ID
  name: string;
  description: string;
  icon: string;
  spaceId: number;

  // 核心数据
  nodes: ChildNode[]; // 所有节点列表
  startNode: ChildNode; // 开始节点
  endNode: ChildNode; // 结束节点

  // 连线信息已包含在节点的 nextNodeIds 或分支配置中，
  // 但为了兼容性，建议尽可能构建完整的数据结构

  editVersion?: number; // 编辑版本号（乐观锁），新建时可不传
  forceCommit?: 0 | 1; // 1 为强制覆盖
}
```

**WorkflowDataV3 构建要点**:

1. **节点 ID**: 必须唯一。新建节点可生成临时负数 ID 或大整数 ID，保存后后端会修正（或保持）。
2. **连接关系**:
   - 普通连接: `node.nextNodeIds: [targetId]`
   - 条件分支: `node.nodeConfig.conditionBranchConfigs[i].nextNodeIds: [targetId]`
   - 意图识别: `node.nodeConfig.intentConfigs[i].nextNodeIds: [targetId]`
   - 异常处理: `node.nodeConfig.exceptionHandleConfig.exceptionHandleNodeIds: [targetId]`

---

## 3. 预览工作流

### 工作流编辑器 URL

```
/space/{spaceId}/workflow/{workflowId}
```

**示例**:

- `/space/123/workflow/456`

### 预览参数

- `?mode=view` - 只读模式
- `?version=x` - 特定版本

---

## 4. 发布工作流

**接口**: `POST /api/workflow/publish`

**参数**:

```typescript
interface IPublish {
  workflowId: number;
  scope: "PUBLIC" | "PRIVATE" | "PROTECTED"; // 发布范围
  remark?: string; // 发布说明
}
```

**服务函数**: `publishWorkflow(data: IPublish)`

---

## 完整生成脚本示例 (Agent 操作指南)

```javascript
// 1. 定义工作流元数据
const workflowMeta = {
  spaceId: 1001,
  name: "智能文档助手",
  description: "自动提取文档内容并总结",
  icon: "https://example.com/icon.png"
};

// 2. 调用创建接口
const createRes = await request('/api/workflow/add', { method: 'POST', data: workflowMeta });
const workflowId = createRes.data.id;

// 3. 构建完整的节点和连接结构 (WorkflowDataV3)
const fullConfig = {
  id: workflowId,
  name: workflowMeta.name,
  description: workflowMeta.description,
  spaceId: workflowMeta.spaceId,
  nodes: [
    {
      id: 1, type: "Start", name: "开始",
      nodeConfig: { inputArgs: [] },
      nextNodeIds: [2]
    },
    {
      id: 2, type: "LLM", name: "AI总结",
      nodeConfig: { modelId: 1, prompt: "总结这篇文章..." },
      nextNodeIds: [3]
    },
    {
      id: 3, type: "End", name: "结束",
      nodeConfig: { outputArgs: [] }
    }
  ],
  // 必须包含 startNode 和 endNode 的引用
  startNode: { id: 1, ... },
  endNode: { id: 3, ... }
};

// 4. 调用全量保存
await request('/api/workflow/save', {
  method: 'POST',
  data: {
    workflowConfig: fullConfig
  }
});

// 5. 返回预览链接
return `/space/${workflowMeta.spaceId}/workflow/${workflowId}`;
```

---

### 3. Add Node (Add Node V3)

> [!IMPORTANT]
> **CRITICAL**: Use this API to creating nodes. Do NOT generate random IDs. The returned ID and default config are required for the workflow to function.

- **URL**: `/api/workflow/node/add`
- **Method**: `POST`
- **TypeScript Interface**: `apiAddNodeV3(data: IAddNode)`

#### Request Payload (`IAddNode`)

```typescript
interface IAddNode {
  workflowId: number;
  type: string; // e.g., 'LLM', 'Code', 'Knowledge'
  typeId?: number; // Optional subtype ID
  name?: string;
  description?: string;
  loopNodeId?: number; // If inside a loop
  extension?: {
    x: number; // Required position
    y: number; // Required position
  };
  nodeConfigDto?: {
    toolName?: string;
    // ... specialized config
  };
}
```

#### Response (`AddNodeResponse`)

Returns the created node object with a system-generated ID and default `nodeConfig`.

```json
{
  "code": 200,
  "data": {
    "id": 123456,
    "name": "LLM_1",
    "type": "LLM",
    "nodeConfig": { ... }
    // ...
  }
}
```

---

### 4. Test Run (Execute Workflow)

- **URL**: `/api/workflow/test/execute`
- **Method**: `POST`
- **Description**: Triggers a test run for the entire workflow.

#### Request Payload (`ITestRun`)

```typescript
interface ITestRun {
  workflowId: number;
  requestId: string; // UUID
  params?: Record<string, any>; // Input arguments
}
```

---

### 5. Browser Console Execution Helper

Since the user session is authenticated in the browser, you can use `fetch` directly in the console (or via `browser_subagent`) to interact with these APIs.

```javascript
// Helper to call Nuwax APIs from the browser console
async function callApi(url, method = "GET", body = null) {
  const headers = {
    "Content-Type": "application/json",
    Authorization: "Bearer " + localStorage.getItem("ACCESS_TOKEN"), // If token is stored in localStorage
  };

  const options = {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  };

  const response = await fetch(url, options);
  return await response.json();
}

// Example: Add an LLM Node
await callApi("/api/workflow/node/add", "POST", {
  workflowId: 1001,
  type: "LLM",
  name: "My LLM Node",
  extension: { x: 100, y: 100 },
});
```
