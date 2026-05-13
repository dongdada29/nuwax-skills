# Workflow Generator - Quick Reference

## 核心变化

**v3.0 更新**：
- ❌ 移除：生成 HTML 让用户执行
- ✅ 新增：直接生成 JSON + 调用 API 导入
- ✅ 新增：对齐 IgetDetails 数据结构
- ✅ 新增：完整 JSON 示例

---

## 标准流程

```
1. 收集信息 → spaceId、名称、描述
2. 设计工作流 → 节点类型、连接关系
3. 生成 JSON → 参考 workflow-json-examples.md
4. 调用 API → POST /api/workflow/save
5. 返回结果 → workflowId + 预览链接
```

---

## 关键文件

| 文件 | 用途 |
|------|------|
| `references/data-structures.md` | **数据结构定义** — IgetDetails、ChildNode |
| `references/workflow-json-examples.md` | **JSON 示例** — 完整工作流配置 |
| `references/node-catalog.md` | 节点类型目录 |
| `references/workflow-patterns.md` | 工作流模式 |

---

## JSON 结构速记

```json
{
  "workflowConfig": {
    "id": 0,
    "spaceId": 752,
    "name": "名称",
    "description": "描述",
    "icon": "",
    "publishStatus": "UNPUBLISHED",
    "extension": { "size": 3 },
    "editVersion": 0,
    "inputArgs": [...],
    "outputArgs": [...],
    "startNode": { "id": 1001, "type": "Start", ... },
    "endNode": { "id": 1002, "type": "End", ... },
    "nodes": [startNode, ..., endNode]
  }
}
```

---

## ID 分配规则

| 节点 | ID |
|------|----|
| Start | 1001 |
| End | 1002 |
| 其他 | 1003, 1004, 1005, ... |

---

## 参数引用格式

```
{nodeId}.output.{key}
```

示例：`1003.output.answer` → 引用节点 1003 的 answer 输出

---

## API 调用

```
POST /api/workflow/save
Body: { workflowConfig: IgetDetails }
Response: { code: '0000', data: workflowId }
```

---

## 常见模式

### 简单对话
```
Start(1001) → LLM(1003) → End(1002)
```

### 条件分支
```
Start(1001) → Condition(1003) ─→ LLM(1004) → End(1002)
                          └→ Code(1005) → End(1002)
```

### 知识库问答
```
Start(1001) → Knowledge(1003) → LLM(1004) → End(1002)
```

---

## ⚠️ 重要提醒

1. **JSON 格式** — 必须严格遵循 `IgetDetails` 结构
2. **nextNodeIds** — 普通节点用 `nextNodeIds`，Condition 用 `conditionBranchConfigs[].nextNodeIds`
3. **extension** — 每个节点都需要 `{ x, y }` 坐标
4. **editVersion** — 新建时为 0
5. **id** — 新建时为 0
