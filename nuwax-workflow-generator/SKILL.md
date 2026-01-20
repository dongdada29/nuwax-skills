---
name: nuwax-workflow-generator
description: 根据用户需求（提示词）快速生成 Nuwax 工作流配置。理解用户意图、选择合适节点、输出 WorkflowDataV3 格式 JSON。
allowed-tools: Read, Write, Edit, Glob, Grep
---

# Workflow Generator - 工作流生成技能

> 将自然语言需求转换为可执行的工作流配置

## 🎯 核心能力

1. **理解用户意图**: 分析自然语言需求，提取关键功能点
2. **节点选择**: 从 26+ 种节点中选择最优组合
3. **配置生成**: 输出符合 `WorkflowDataV3` 格式的 JSON
4. **模式匹配**: 识别常见工作流模式，快速生成

---

## 📦 Selective Reading Rule

| File                              | When to Read                  |
| --------------------------------- | ----------------------------- |
| `references/node-catalog.md`      | 需要查看节点类型详情时        |
| `references/workflow-patterns.md` | 需要参考常见工作流模式时      |
| `references/data-structures.md`   | 需要了解数据结构细节时        |
| `references/api-integration.md`   | 需要调用 API 创建/更新/预览时 |
| `examples/*.json`                 | 需要完整示例参考时            |

---

## 🔄 生成流程

### Step 1: 需求分析

从用户描述中提取：

- **核心目标**: 工作流要完成什么？
- **输入来源**: 数据从哪来？（用户输入/API/知识库/数据库）
- **处理逻辑**: 是否有条件判断？是否需要循环？
- **输出目标**: 最终输出什么？（文本/数据/调用外部服务）

### Step 2: 节点选择决策树

```
用户需求
├── 需要 AI 理解/生成？ → LLM
├── 需要查询知识？ → Knowledge
├── 需要条件判断？ → Condition / IntentRecognition
├── 需要循环处理？ → Loop
├── 需要调用 API？ → HTTPRequest
├── 需要调用插件？ → Plugin / MCP
├── 需要处理数据？
│   ├── 代码处理 → Code
│   ├── 文本处理 → TextProcessing
│   └── 变量操作 → Variable / VariableAggregation
├── 需要数据库操作？ → TableDataQuery / TableDataAdd / ...
├── 需要用户交互？ → QA
└── 需要文档处理？ → DocumentExtraction
```

### Step 3: 连接节点

1. 每个工作流必须以 `Start` 开始，以 `End` 结束
2. 通过 `nextNodeIds` 连接节点
3. 分支节点（Condition/IntentRecognition）需要为每个分支设置不同的 `nextNodeIds`
4. 循环节点（Loop）需要包含 `LoopStart` 和 `LoopEnd` 内部节点

### Step 4: 生成配置

使用 `WorkflowDataV3` 格式输出：

```json
{
  "workflowId": 0,
  "nodes": [...],
  "edges": [...],
  "metadata": {
    "name": "工作流名称",
    "description": "工作流描述"
  }
}
```

---

## 🏗️ 节点类型速查

### 核心节点（常用）

| 类型          | 用途     | 关键配置                                 |
| ------------- | -------- | ---------------------------------------- |
| `Start`       | 入口     | `inputArgs` 定义输入参数                 |
| `End`         | 出口     | `outputArgs` 定义返回值                  |
| `LLM`         | AI 调用  | `modelId`, `skillComponentConfigs`       |
| `Knowledge`   | 知识库   | `knowledgeBaseConfigs`, `searchStrategy` |
| `Condition`   | 条件分支 | `conditionBranchConfigs`                 |
| `HTTPRequest` | API 调用 | HTTP 方法、URL、参数                     |
| `Code`        | 代码执行 | `inputArgs`, `outputArgs`                |
| `Variable`    | 变量操作 | `configType`, `inputArgs`                |

### 高级节点

| 类型                  | 用途     | 关键配置                                |
| --------------------- | -------- | --------------------------------------- |
| `Loop`                | 循环     | `loopType`, 内含 `LoopStart`/`LoopEnd`  |
| `IntentRecognition`   | 意图识别 | `intentConfigs`                         |
| `QA`                  | 问答交互 | `answerType`, `options`                 |
| `Plugin`              | 插件调用 | 插件 ID 和配置                          |
| `MCP`                 | MCP 服务 | MCP 配置                                |
| `DocumentExtraction`  | 文档提取 | 文件输入配置                            |
| `VariableAggregation` | 变量聚合 | `aggregationStrategy`, `variableGroups` |

---

## 📝 常见模式

### 1. 简单对话

```
Start → LLM → End
```

用途：基础 AI 问答

### 2. 知识库问答

```
Start → Knowledge → LLM → End
```

用途：基于知识库的智能问答

### 3. 条件路由

```
Start → Condition ─┬─ [IF] → 处理A → End
                   └─ [ELSE] → 处理B → End
```

用途：根据条件执行不同流程

### 4. 批量处理

```
Start → Loop ─┬─ LoopStart → 处理逻辑 → LoopEnd ─┘
              └─────────────────────────────────→ End
```

用途：循环处理数组数据

### 5. API + AI

```
Start → HTTPRequest → LLM → End
```

用途：获取外部数据并用 AI 处理

### 6. 多步骤 Agent

```
Start → LLM(分析) → Plugin(执行) → LLM(总结) → End
```

用途：复杂任务分步执行

---

## 🔗 相关资源

- **源码位置**: `src/pages/Antv-X6/v3/`
- **节点工厂**: `utils/nodeDefaultConfigFactory.ts`
- **类型定义**: `types/interfaces.ts`
- **代理服务**: `services/workflowProxyV3.ts`

---

## 💡 生成提示

生成工作流时，请：

1. 确保节点 ID 唯一且递增
2. 正确设置 `nextNodeIds` 连接
3. 为每个节点提供有意义的 `name` 和 `description`
4. 使用 `nodeDefaultConfigFactory` 中的默认配置作为基础
5. 考虑异常处理配置（`exceptionHandleConfig`）
