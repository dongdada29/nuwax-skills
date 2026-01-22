# 工作流节点创建流程说明

> **重要**: Start 和 End 节点由系统自动创建,不需要手动添加!
> **节点 ID 动态映射**: 前端配置使用逻辑 ID (1,2,3...),API 返回真实 ID (1001,2001...)

## 🔄 正确的创建流程

### Step 1: 创建工作流
```javascript
POST /api/workflow/add
{
  spaceId: 123,
  name: "工作流名称",
  description: "描述"
}

// 返回: workflowId
// 系统自动创建: Start 节点和 End 节点
```

### Step 2: 获取工作流详情 (获取 Start/End 节点 ID)
```javascript
GET /api/workflow/details?id={workflowId}

// 返回包含:
{
  startNode: { id: 1001, ... },  // 系统自动创建
  endNode: { id: 1002, ... },    // 系统自动创建
  nodes: []                      // 初始为空
}
```

### Step 3: 添加中间节点 (LLM/Knowledge/Code 等)
```javascript
POST /api/workflow/node/add
{
  workflowId: 123,
  type: "LLM",
  name: "AI 回复",
  extension: { x: 300, y: 100 }
}

// 返回: { id: 2001, ... }  ← 保存这个真实 ID
```

### Step 4: 更新节点连接关系
```javascript
// 使用 Step 2 获取的 workflowData
workflowData.startNode.nextNodeIds = [2001];  // Start → LLM
workflowData.nodes[0].nextNodeIds = [1002];   // LLM → End
```

### Step 5: 全量保存工作流
```javascript
POST /api/workflow/save
{
  workflowConfig: workflowData  // 包含所有节点的完整配置
}
```

## 📝 关键要点

1. **Start/End 节点**: 创建工作流时自动生成,通过 `/api/workflow/details` 获取
2. **中间节点**: 通过 `/api/workflow/node/add` 添加,返回真实的节点 ID
3. **连接关系**: 使用真实的节点 ID 更新 `nextNodeIds`
4. **全量保存**: 使用 `/api/workflow/save` 一次性保存完整配置

## 🚫 常见错误

❌ **错误做法**: 尝试通过 `/api/workflow/node/add` 添加 Start 或 End 节点
✅ **正确做法**: 创建工作流后通过 `/api/workflow/details` 获取

❌ **错误做法**: 使用自定义的节点 ID (如 `node_1`, `node_2`)
✅ **正确做法**: 使用 API 返回的真实节点 ID

## 📦 workflow-manager.html 更新要点

确保 `workflow-manager.html` 遵循以下流程:

```javascript
async function executeCreation() {
  await createWorkflow();           // 1. 创建,获取 workflowId
  await getWorkflowDetails();       // 2. 获取 Start/End ID
  await addNodes();                 // 3. 添加中间节点,保存返回的 ID
  await updateConnections();        // 4. 使用真实 ID 更新连接
  await saveWorkflow();             // 5. 全量保存
  showSuccess('创建');
}
```

## 🎯 节点 ID 映射关系

```javascript
{
  startNodeId: 1001,    // 从 /api/workflow/details 获取
  endNodeId: 1002,      // 从 /api/workflow/details 获取
  addedNodeIds: [       // 从 /api/workflow/node/add 返回
    2001,               // LLM 节点
    2002,               // Knowledge 节点
    2003                // Code 节点
  ]
}

// 连接关系:
startNode.nextNodeIds = [2001]
nodes[0].nextNodeIds = [2002]   // 2001 → 2002
nodes[1].nextNodeIds = [2003]   // 2002 → 2003
nodes[2].nextNodeIds = [1002]   // 2003 → End
```

## 🔗 参考链接

**基础接口**:
- 创建工作流: `/api/workflow/add`
- 获取详情: `/api/workflow/details?id={workflowId}`
- 查询工作流: `/api/workflow/{workflowId}` (示例: https://testagent.xspaceagi.com/api/workflow/1244)
- 添加节点: `/api/workflow/node/add`
- 保存配置: `/api/workflow/save`
- 发布: `/api/workflow/publish`
- 试运行: `/api/workflow/test/execute`

**示例响应结构**:
```json
{
  "code": 200,
  "data": {
    "id": 1244,
    "name": "数据处理管道",
    "startNode": { "id": 1001, "type": "Start", ... },
    "endNode": { "id": 1002, "type": "End", ... },
    "nodes": [
      { "id": 2001, "type": "DocumentExtraction", ... },
      { "id": 2002, "type": "LLM", ... }
    ]
  }
}
```
