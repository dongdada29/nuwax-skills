---
name: nuwax-workflow-generator
version: 3.0.0
description: Nuwax V3 工作流生成技能。根据用户需求生成完整的工作流 JSON 配置，通过 API 导入平台。
metadata: {
  "nodes": ["Start", "End", "LLM", "Code", "Condition", "IntentRecognition", "Loop", "HTTPRequest", "Knowledge", "DocumentExtraction", "MCP", "Agent"],
  "patterns": ["sequential", "conditional", "loop", "parallel"]
}
---

# Nuwax Workflow Generator

> 根据用户需求生成工作流 JSON，通过 API 导入 Nuwax 平台

## 快速开始

```
1. 收集信息：spaceId、工作流名称、描述
2. 设计工作流：确定节点类型和连接关系
3. 生成 JSON：参考 references/workflow-json-examples.md
4. 调用 API：POST /api/workflow/save
5. 返回结果：提供 workflowId 和预览链接
```

---

## 核心能力

| 能力 | 描述 |
|------|------|
| **工作流设计** | 根据需求设计节点和连接 |
| **JSON 生成** | 生成符合 IgetDetails 结构的 JSON |
| **API 导入** | 通过 POST /api/workflow/save 导入平台 |
| **节点配置** | 26 种节点类型，自动生成配置 |
| **条件分支** | IF/ELSE_IF/ELSE 逻辑处理 |
| **循环控制** | 支持 ARRAY_LOOP/SPECIFY_TIMES_LOOP |

---

## 文档结构

| 文件 | 说明 |
|------|------|
| **SKILL.md** | 技能主文件（本文件） |
| **IMPLEMENTATION_GUIDE.md** | 实现指南 |
| **references/data-structures.md** | 数据结构定义（IgetDetails、ChildNode 等） |
| **references/workflow-json-examples.md** | 完整 JSON 示例 |
| **references/node-catalog.md** | 节点类型目录 |
| **references/workflow-patterns.md** | 工作流模式 |

---

## 工作流模式

### 模式 1：顺序执行

```
Start → Node1 → Node2 → End
```

### 模式 2：条件分支

```
Start → Condition ─→ True ─→ Node1 → End
                │
                False
                ↓
              Node2 → End
```

### 模式 3：循环处理

```
Start → Loop → Node1 → LoopCondition ─→ Continue → Loop
                              │
                              Break
                              ↓
                            End
```

---

## 节点类型速查

### 核心节点
| 类型 | 用途 |
|------|------|
| `Start` | 入口点，定义输入参数 |
| `End` | 出口点，定义输出参数 |
| `LLM` | AI 推理，配置 modelId |
| `Code` | 代码执行 |

### 逻辑控制
| 类型 | 用途 |
|------|------|
| `Condition` | 条件分支（IF/ELSE_IF/ELSE） |
| `IntentRecognition` | 意图识别 |
| `Loop` | 循环（ARRAY_LOOP/SPECIFY_TIMES_LOOP） |
| `Interval` | 暂停/延时 |

### 外部集成
| 类型 | 用途 |
|------|------|
| `HTTPRequest` | HTTP 调用 |
| `Knowledge` | 知识库检索 |
| `MCP` | MCP 服务调用 |
| `Plugin` | 插件调用 |

---

## 使用流程

### 标准流程

```
1. 收集信息
   - spaceId（必填）
   - 工作流名称（必填）
   - 描述（可选）

2. 设计工作流
   - 确定节点类型和数量
   - 设计连接关系
   - 配置节点参数

3. 生成 JSON
   - 参考 references/workflow-json-examples.md
   - 使用 IgetDetails 结构
   - 确保 nextNodeIds 正确

4. 调用 API
   - POST /api/workflow/save
   - Body: { workflowConfig: IgetDetails }
   - 解析返回的 workflowId

5. 返回结果
   - 提供 workflowId
   - 提供预览链接：/space/{spaceId}/workflow/{workflowId}
```

---

## 关键规则

### 1. ID 分配
- Start 节点：固定 `1001`
- End 节点：固定 `1002`
- 其他节点：从 `1003` 开始递增

### 2. 参数引用
- 格式：`{nodeId}.output.{key}`
- 示例：`1003.output.answer`

### 3. 分支配置
- Condition 节点：通过 `conditionBranchConfigs[].nextNodeIds`
- IntentRecognition 节点：通过 `intentConfigs[].nextNodeIds`

### 4. API 调用
- 端点：`POST /api/workflow/save`
- 认证：通过 MCP token（具体方式待确认）
- 成功码：`code: '0000'`

---

## 重要提示

⚠️ **JSON 格式**：必须严格遵循 `IgetDetails` 结构，参考 `references/data-structures.md`

⚠️ **节点 ID**：Start=1001, End=1002，其他从 1003 开始

⚠️ **连接顺序**：先创建所有节点，再通过 nextNodeIds 建立连接

⚠️ **参数绑定**：使用 `bindValueType: 'Reference'` + `bindValue: '{nodeId}.output.{key}'` 引用上游输出
