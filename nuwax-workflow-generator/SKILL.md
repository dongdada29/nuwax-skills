---
name: nuwax-workflow-generator
version: 2.0.0
description: 专业的 Nuwax V3 工作流生成技能。支持创建、编辑和管理复杂工作流，具备完整的节点配置、连接管理、条件分支、循环控制等能力。
homepage: https://testagent.xspaceagi.com
metadata: {
  "nodes": ["Start", "End", "LLM", "Code", "Condition", "IntentRecognition", "Loop", "HTTPRequest", "Knowledge", "DocumentExtraction"],
  "patterns": ["sequential", "conditional", "loop", "parallel"],
  "workflow_examples": ["https://testagent.xspaceagi.com/space/752/workflow/1287"]
}
---

# Nuwax Workflow Generator

> 专业的智能体工作流生成技能

## 快速开始

```bash
# 1. 获取工作流信息
spaceId: 752
workflowName: "PDF内容同步提取"
description: "智能文档解析工作流"

# 2. 使用 WorkflowBuilder 创建
# 参考: nuwax-workflow-generator/utils/workflowBuilder.ts

# 3. 生成执行脚本
# 参考: nuwax-workflow-generator/utils/browserExecutor.ts
```

**工作流示例**: [PDF内容同步提取](https://testagent.xspaceagi.com/space/752/workflow/1287)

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

| File | URL |
|------|-----|
| **SKILL.md** (this file) | `nuwax-workflow-generator/SKILL.md` |
| **IMPLEMENTATION_GUIDE.md** | `nuwax-workflow-generator/IMPLEMENTATION_GUIDE.md` |
| **QUICK_REFERENCE.md** | `nuwax-workflow-generator/QUICK_REFERENCE.md` |
| **package.json** | `nuwax-workflow-generator/package.json` |

---

## 工作流模式参考

### 模式 1: 顺序执行（线性流程）

```
Start → Node1 → Node2 → End
```

**适用场景**: 简单的单步骤任务

### 模式 2: 条件分支（PDF工作流模式）

```
Start → [fileSize > 100MB?] ─→ True ─→ 错误提示 → End
                │
                False
                ↓
        创建解析任务 → 循环查询 → [完成?] ─→ True ─→ 提取结果 → End
                                        │
                                        False
                                        ↓
                                    暂停3秒 → 返回循环
```

**关键元素**:
- `Condition` 节点: 条件判断 (`fileSize > 100000000`)
- `Loop` 节点: 轮询机制 (`查询PDF解析任务状态`)
- `IntentRecognition` 节点: 状态判断 (`complete = true`)
- `DocumentExtraction` 节点: 结果提取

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

### 示例: 创建 PDF 解析工作流

```typescript
import { WorkflowBuilder } from './utils/workflowBuilder';

const builder = new WorkflowBuilder(0, 752, 'PDF内容同步提取', '智能文档解析');

// Start 节点
builder.addStartNode([
  { key: 'fileUrl', name: '文件URL', dataType: 'String' },
  { key: 'fileSize', name: '文件大小', dataType: 'Number' }
]);

// 条件分支: 检查文件大小
const conditionNode = builder.addConditionNode('文件大小检查');
const errorNode = builder.addCodeNode('错误提示');
const createTaskNode = builder.addHTTPRequestNode('创建PDF解析任务');

// 循环: 查询任务状态
const loopNode = builder.addLoopNode('轮询解析状态');
const queryNode = builder.addHTTPRequestNode('查询PDF解析任务状态');
const intentNode = builder.addIntentRecognitionNode('判断是否解析完成');

// 获取结果
const extractNode = builder.addDocumentExtractionNode('文档提取');
builder.addEndNode([{ key: 'result', name: '解析结果', dataType: 'String' }]);

// 建立连接
builder.connect(1001, conditionNode.id);
builder.connect(conditionNode.id, errorNode.id, 'IF', { firstArg: { bindValue: 'fileSize' }, compareType: 'GREATER_THAN', secondArg: { bindValue: '100000000' } });
builder.connect(conditionNode.id, createTaskNode.id);
builder.connect(createTaskNode.id, loopNode.id);
builder.connect(loopNode.id, queryNode.id);
builder.connect(queryNode.id, intentNode.id);
builder.connect(intentNode.id, extractNode.id, 'IF', { firstArg: { bindValue: 'complete' }, compareType: 'EQUAL', secondArg: { bindValue: 'true' } });
builder.connect(intentNode.id, loopNode.id, 'ELSE');
builder.connect(extractNode.id, 1002);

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

---

## 参考资源

- **实现指南**: `IMPLEMENTATION_GUIDE.md`
- **快速参考**: `QUICK_REFERENCE.md`
- **节点目录**: `references/node-catalog.md`
- **工作流示例**: [PDF内容同步提取](https://testagent.xspaceagi.com/space/752/workflow/1287)
