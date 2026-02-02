---
name: nuwax-workflow-generator
version: 2.0.0
description: 专业的 Nuwax V3 工作流生成技能。支持创建、编辑和管理复杂工作流，具备完整的节点配置、连接管理、条件分支、循环控制等能力。
metadata: {
  "nodes": ["Start", "End", "LLM", "Code", "Condition", "IntentRecognition", "Loop", "HTTPRequest", "Knowledge", "DocumentExtraction"],
  "patterns": ["sequential", "conditional", "loop", "parallel"]
}
---

# Nuwax Workflow Generator

> 专业的智能体工作流生成技能

## 快速开始

```bash
# 1. 获取工作流信息
spaceId: 你的工作空间ID
workflowName: "工作流名称"
description: "工作流描述"

# 2. 使用 WorkflowBuilder 创建
# 参考: nuwax-workflow-generator/utils/workflowBuilder.ts

# 3. 生成执行脚本
# 参考: nuwax-workflow-generator/utils/browserExecutor.ts
```

---

## 核心能力

| 能力 | 描述 |
|------|------|
| **工作流生命周期** | 创建、编辑、保存、发布、测试执行 |
| **节点配置** | 26种节点类型，自动生成配置 |
| **连接管理** | 自动维护 nextNodeIds 依赖关系 |
| **条件分支** | IF/ELSE_IF/ELSE 逻辑处理 |
| **循环控制** | 支持 UNTIL/WHILE/FOR 循环模式 |
| **脚本生成** | 生成浏览器可执行 HTML |

---

## Skill Files

| File | Description |
|------|-------------|
| **SKILL.md** (this file) | 技能主文件 |
| **IMPLEMENTATION_GUIDE.md** | 完整实现指南 |
| **QUICK_REFERENCE.md** | 快速参考卡片 |
| **package.json** | 元数据配置 |

---

## 工作流模式参考

### 模式 1: 顺序执行（线性流程）

```
Start → Node1 → Node2 → End
```

**适用场景**: 简单的单步骤任务

### 模式 2: 条件分支（异步任务轮询模式）

```
Start → [条件判断] ─→ True ─→ 错误处理 → End
                │
                False
                ↓
        异步任务创建 → 循环查询 → [完成检测] ─→ True ─→ 结果处理 → End
                                            │
                                            False
                                            ↓
                                        暂停等待 → 返回循环
```

**节点配置要点**:

| 节点类型 | 配置说明 |
|----------|----------|
| `Condition` | 比较类型: EQUAL, GREATER_THAN, LESS_THAN 等 |
| `HTTPRequest` | POST 创建任务, GET 查询状态 |
| `IntentRecognition` | 识别返回字段 (如 complete=true) |
| `Loop` | 配合暂停节点实现轮询 |
| `DocumentExtraction` | 提取最终解析结果 |

### 模式 3: 循环处理

```
Start → Loop → [条件判断] ─→ True ─→ 处理节点 → 下一轮
                    │
                    False
                    ↓
                  End
```

### 模式 4: 变量聚合

```
Start → [Node1, Node2, Node3] → VariableAggregation → End
```

---

## 节点类型速查

### 核心节点

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `Start` | 入口点 | `inputArgs` 定义输入参数 |
| `End` | 出口点 | `outputArgs` 定义返回值 |
| `LLM` | AI 推理 | `modelId`, `skillComponentConfigs` |
| `Code` | 代码执行 | `inputArgs`, `outputArgs` |

### 逻辑控制

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `Condition` | 条件分支 | `conditionBranchConfigs` |
| `IntentRecognition` | 意图/状态识别 | `intentConfigs` |
| `Loop` | 循环控制 | `loopConfig` |

### 数据处理

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `Variable` | 变量操作 | `configType` (SET/GET/DELETE) |
| `VariableAggregation` | 变量聚合 | `aggregationStrategy` |

### 外部集成

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `HTTPRequest` | HTTP 调用 | URL, method, headers, body |
| `Knowledge` | 知识库 | `knowledgeBaseConfigs` |
| `DocumentExtraction` | 文档提取 | `extractionType` |
| `Plugin` | 插件 | `pluginId` |
| `MCP` | MCP 服务 | `mcpConfig` |

---

## 使用流程

### 标准流程

```markdown
1. **收集信息**
   - spaceId (必填)
   - 工作流名称 (必填)
   - 描述 (可选)

2. **设计工作流**
   - 参考 IMPLEMENTATION_GUIDE.md
   - 使用 WorkflowBuilder 构建
   - 定义节点和连接

3. **生成执行脚本**
   - 使用 browserExecutor 生成 HTML
   - 保存为 .html 文件

4. **用户执行**
   - 用户在已登录状态打开 HTML
   - 返回执行结果

5. **完成**
   - 解析 workflowId
   - 提供预览链接
```

### 示例: 创建异步任务轮询工作流

```typescript
import { WorkflowBuilder } from './utils/workflowBuilder';

const builder = new WorkflowBuilder(0, spaceId, '异步任务处理', '智能任务处理');

// Start 节点
builder.addStartNode([
  { key: 'input', name: '输入', dataType: 'String' }
]);

// 条件分支节点
const conditionNode = builder.addConditionNode('条件检查');
const errorNode = builder.addCodeNode('错误处理');

// 异步任务节点
const createTaskNode = builder.addHTTPRequestNode('创建任务', '/api/task', 'POST');

// 循环查询节点
const loopNode = builder.addLoopNode('轮询状态');
const queryTaskNode = builder.addHTTPRequestNode('查询任务', '/api/task/status', 'GET');
const intentNode = builder.addIntentRecognitionNode('判断完成');

// 结果处理
const processNode = builder.addCodeNode('结果处理');
builder.addEndNode([{ key: 'output', name: '输出', dataType: 'String' }]);

// 建立连接
builder.connect(1001, conditionNode.id);
builder.connect(conditionNode.id, errorNode.id, 'IF', {
  firstArg: { bindValue: 'input' },
  compareType: 'EQUAL',
  secondArg: { bindValue: 'error' }
});
builder.connect(conditionNode.id, createTaskNode.id);
builder.connect(createTaskNode.id, loopNode.id);
builder.connect(loopNode.id, queryTaskNode.id);
builder.connect(queryTaskNode.id, intentNode.id);
builder.connect(intentNode.id, processNode.id, 'IF', {
  firstArg: { bindValue: 'complete' },
  compareType: 'EQUAL',
  secondArg: { bindValue: 'true' }
});
builder.connect(intentNode.id, loopNode.id, 'ELSE');
builder.connect(processNode.id, 1002);

const config = builder.toSavePayload();
```

---

## 工具函数

### WorkflowBuilder

```typescript
// 基础方法
new WorkflowBuilder(workflowId, spaceId, name, description)

// 节点添加
.addStartNode(inputArgs)
.addEndNode(outputArgs)
.addLLMNode(name, modelId, prompt)
.addCodeNode(name, inputs, outputs)
.addConditionNode(name)
.addLoopNode(name, loopType)
.addHTTPRequestNode(name, url, method)
.addKnowledgeNode(name, kbId)
.addDocumentExtractionNode(name, type)

// 连接方法
.connect(sourceId, targetId, branchType?, condition?)
```

### BrowserExecutor

```typescript
generateHtmlPage(title, operations, options)
```

---

## 重要提示

⚠️ **认证说明**: 智能体环境无登录状态，必须生成浏览器执行工具

⚠️ **节点 ID**: Start=1001, End=1002，由系统自动分配

⚠️ **连接顺序**: 先创建所有节点，再建立连接关系

⚠️ **轮询模式**: 循环内需要包含暂停节点避免 API 限流

---

## 参考资源

- **实现指南**: `IMPLEMENTATION_GUIDE.md`
- **快速参考**: `QUICK_REFERENCE.md`
- **节点目录**: `references/node-catalog.md`
- **模式示例**: 参考异步任务轮询模式的节点配置
