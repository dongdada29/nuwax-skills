# Workflow Generator Implementation Guide

> 智能体实际使用指南 — 如何生成工作流 JSON 并通过 API 导入平台

## 核心原则

1. **生成 JSON，不是 HTML** — 直接生成符合 `IgetDetails` 结构的 JSON
2. **调用 API 导入** — 通过 `POST /api/workflow/save` 创建工作流
3. **参考数据结构** — 使用 `references/data-structures.md` 确保格式正确
4. **参考 JSON 示例** — 使用 `references/workflow-json-examples.md` 作为模板

---

## 标准工作流程

### Step 1: 收集用户信息

```
请提供以下信息以创建工作流：

1. 工作空间 ID (spaceId) — 必填
2. 工作流名称 — 必填
3. 工作流描述 — 可选
```

**重要**：如果用户未提供 spaceId，必须主动询问。

---

### Step 2: 设计工作流

根据用户需求，确定：
- 需要哪些节点
- 节点之间的连接关系
- 每个节点的配置

**常见模式**：

```
简单对话：Start → LLM → End
知识库问答：Start → Knowledge → LLM → End
条件分支：Start → Condition → [LLM/Code] → End
循环处理：Start → Loop → Node → LoopCondition → End
```

---

### Step 3: 生成 JSON

参考 `references/workflow-json-examples.md`，生成完整的 `IgetDetails` JSON。

**关键字段**：

```json
{
  "workflowConfig": {
    "id": 0,
    "spaceId": 752,
    "name": "工作流名称",
    "description": "描述",
    "icon": "",
    "publishStatus": "UNPUBLISHED",
    "extension": { "size": 3 },
    "editVersion": 0,
    "inputArgs": [...],
    "outputArgs": [...],
    "startNode": {...},
    "endNode": {...},
    "nodes": [...]
  }
}
```

**节点配置要点**：

```json
{
  "id": 1003,
  "name": "节点名称",
  "type": "LLM",
  "shape": "general-Node",
  "nextNodeIds": [1002],
  "nodeConfig": {
    "modelId": 1,
    "inputArgs": [
      {
        "key": "question",
        "name": "问题",
        "dataType": "String",
        "bindValueType": "Reference",
        "bindValue": "1001.output.question"
      }
    ],
    "outputArgs": [
      {
        "key": "answer",
        "name": "答案",
        "dataType": "String"
      }
    ],
    "extension": { "x": 300, "y": 200 }
  }
}
```

---

### Step 4: 调用 API 导入

```
POST /api/workflow/save
Content-Type: application/json
Authorization: Bearer <token>  // 认证方式待确认

{
  "workflowConfig": { ... }
}
```

**响应**：

```json
{
  "code": "0000",
  "data": 1270  // workflowId
}
```

---

### Step 5: 返回结果

```
✅ 工作流创建成功！

工作流 ID: 1270
预览链接: /space/{spaceId}/workflow/1270
```

---

## 节点配置参考

### LLM 节点

```json
{
  "type": "LLM",
  "nodeConfig": {
    "modelId": 1,
    "inputArgs": [
      {
        "key": "prompt",
        "name": "提示词",
        "dataType": "String",
        "bindValueType": "Reference",
        "bindValue": "1001.output.question"
      }
    ],
    "outputArgs": [
      {
        "key": "response",
        "name": "回复",
        "dataType": "String"
      }
    ]
  }
}
```

### Condition 节点

```json
{
  "type": "Condition",
  "nextNodeIds": [1004, 1005],
  "nodeConfig": {
    "conditionBranchConfigs": [
      {
        "uuid": "branch-if-001",
        "branchType": "IF",
        "conditionType": "AND",
        "conditionArgs": [
          {
            "firstArg": {
              "bindValueType": "Reference",
              "bindValue": "1001.output.input"
            },
            "compareType": "EQUAL",
            "secondArg": {
              "bindValueType": "Input",
              "bindValue": "yes"
            }
          }
        ],
        "nextNodeIds": [1004]
      },
      {
        "uuid": "branch-else-001",
        "branchType": "ELSE",
        "conditionType": "AND",
        "conditionArgs": [],
        "nextNodeIds": [1005]
      }
    ]
  }
}
```

### Knowledge 节点

```json
{
  "type": "Knowledge",
  "nodeConfig": {
    "knowledgeBaseConfigs": [
      {
        "knowledgeBaseId": 123,
        "name": "知识库名称",
        "description": "描述",
        "icon": "",
        "type": "Knowledge"
      }
    ],
    "searchStrategy": "MIXED",
    "maxRecallCount": 5,
    "matchingDegree": 0.7
  }
}
```

---

## 注意事项

1. **节点 ID** — Start=1001, End=1002, 其他从 1003 开始
2. **nextNodeIds** — 普通节点用 `nextNodeIds`，Condition 用 `conditionBranchConfigs[].nextNodeIds`
3. **参数引用** — 使用 `bindValueType: 'Reference'` + `bindValue: '{nodeId}.output.{key}'`
4. **extension** — 每个节点都需要 `extension: { x, y }` 定义位置
5. **workflowId** — 新建时为 0，API 会返回实际 ID

---

## 调试技巧

1. **JSON 格式错误** — 检查是否严格遵循 `IgetDetails` 结构
2. **节点不连接** — 检查 `nextNodeIds` 是否正确
3. **参数不传递** — 检查 `bindValue` 格式是否为 `{nodeId}.output.{key}`
4. **API 返回错误** — 检查 `code` 是否为 `'0000'`
