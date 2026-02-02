---
name: nuwax-workflow-generator
description: 根据用户需求创建和编辑 Nuwax V3 工作流。提供完整的工作流生命周期管理，包括创建工作流、添加节点、配置连接、保存发布和测试执行。
allowed-tools: Read, Write, Edit, Glob, Grep, WebSearch
---

# Nuwax Workflow Generator - 工作流生成技能

> 智能体专用技能，用于创建、编辑和管理 Nuwax V3 工作流

## 核心能力

1. **工作流生命周期管理**: 创建、编辑、保存、发布、测试
2. **节点配置生成**: 根据需求生成 26 种节点的完整配置
3. **连接关系管理**: 自动计算和维护节点的 nextNodeIds
4. **执行脚本生成**: 生成浏览器执行工具完成 API 调用

---

## � 可用工具

### 工作流管理工具

#### `workflow.createWorkflow`

创建新工作流并获取 workflowId。

**参数**:
```typescript
{
  spaceId: number,      // 工作空间 ID (必填)
  name: string,         // 工作流名称 (必填)
  description: string,  // 工作流描述 (可选)
}
```

**返回**:
```typescript
{
  workflowId: number,   // 新创建的工作流 ID
  startNodeId: number,  // 系统自动创建的 Start 节点 ID
  endNodeId: number,    // 系统自动创建的 End 节点 ID
}
```

**示例**:
```
workspace_id: 123
name: "智能客服助手"
description: "基于知识库的智能问答工作流"
```

---

#### `workflow.getWorkflowDetails`

获取工作流详情，包括所有节点和配置。

**参数**:
```typescript
{
  workflowId: number,   // 工作流 ID (必填)
}
```

**返回**:
```typescript
{
  id: number,
  name: string,
  spaceId: number,
  nodes: ChildNode[],   // 所有中间节点
  startNode: ChildNode, // 开始节点
  endNode?: ChildNode,  // 结束节点
}
```

---

#### `workflow.saveWorkflow`

保存工作流配置（全量更新）。

**参数**:
```typescript
{
  workflowId: number,
  name?: string,
  description?: string,
  nodes: ChildNode[],   // 所有节点
  startNode: ChildNode,
  endNode: ChildNode,
}
```

**返回**: `{ success: boolean, message: string }`

---

#### `workflow.publishWorkflow`

发布工作流。

**参数**:
```typescript
{
  workflowId: number,
  scope: "PUBLIC" | "PRIVATE" | "PROTECTED",
}
```

---

#### `workflow.testExecute`

测试执行工作流。

**参数**:
```typescript
{
  workflowId: number,
  params?: Record<string, any>,  // 输入参数
}
```

---

### 节点配置工具

#### `node.createNodeConfig`

根据节点类型生成默认配置。

**参数**:
```typescript
{
  type: NodeType,       // 节点类型 (必填)
  name?: string,        // 节点名称 (可选)
  x?: number,           // X 坐标 (默认: 100)
  y?: number,           // Y 坐标 (默认: 100)
  options?: object,     // 类型特定配置
}
```

**支持的节点类型**:
- `Start` - 开始节点
- `End` - 结束节点
- `LLM` - 大模型节点
- `Code` - 代码节点
- `Condition` - 条件分支节点
- `IntentRecognition` - 意图识别节点
- `Loop` - 循环节点
- `QA` - 问答节点
- `Variable` - 变量节点
- `VariableAggregation` - 变量聚合节点
- `Knowledge` - 知识库节点
- `HTTPRequest` - HTTP 请求节点
- `Plugin` - 插件节点
- `DocumentExtraction` - 文档提取节点
- 以及更多...

**返回**:
```typescript
{
  id: number,           // 生成的唯一 ID
  name: string,
  type: string,
  workflowId: number,
  nextNodeIds: number[],
  nodeConfig: {
    extension: { x, y },
    inputArgs?: [...],
    outputArgs?: [...],
    // 类型特定配置...
  }
}
```

---

#### `node.updateNodeConfig`

更新现有节点的配置。

**参数**:
```typescript
{
  nodeId: number,
  updates: Partial<NodeConfig>,
}
```

---

#### `node.deleteNode`

删除节点并清理相关连接。

**参数**:
```typescript
{
  nodeId: number,
}
```

---

### 连接管理工具

#### `connection.connectNodes`

建立两个节点之间的连接。

**参数**:
```typescript
{
  sourceNodeId: number,
  targetNodeId: number,
}
```

**返回**: 更新后的节点配置

---

#### `connection.disconnectNodes`

断开两个节点之间的连接。

**参数**:
```typescript
{
  sourceNodeId: number,
  targetNodeId: number,
}
```

---

#### `connection.createConditionBranch`

为条件节点创建分支连接。

**参数**:
```typescript
{
  conditionNodeId: number,
  branchType: "IF" | "ELSE_IF" | "ELSE",
  targetNodeId: number,
  condition?: {           // IF/ELSE_IF 需要条件
    firstArg: { bindValue: string },
    compareType: "EQUAL" | "NOT_EQUAL" | "CONTAINS" | etc,
    secondArg: { bindValue: string },
  },
}
```

---

### 工作流构建工具

#### `workflowBuilder.buildFromPrompt`

根据自然语言需求构建完整工作流。

**参数**:
```typescript
{
  spaceId: number,
  name: string,
  description: string,
  prompt: string,        // 自然语言需求描述
}
```

**返回**:
```typescript
{
  workflowConfig: {
    workflowId: number,
    nodes: ChildNode[],
    connections: { [nodeId]: number[] },
  },
  executionScript: string,  // 可执行的浏览器脚本
}
```

---

#### `workflowBuilder.addNodeToWorkflow`

向现有工作流添加节点并建立连接。

**参数**:
```typescript
{
  workflowId: number,
  nodeType: NodeType,
  nodeName: string,
  position: { x: number, y: number },
  connectFrom?: number,     // 从哪个节点连接过来
}
```

---

### 脚本生成工具

#### `script.generateExecutionScript`

生成浏览器执行脚本。

**参数**:
```typescript
{
  workflowId: number,
  spaceId: number,
  operations: Array<{
    type: "addNode" | "updateNode" | "connect" | "save",
    params: object,
  }>,
}
```

**返回**:
```typescript
{
  html: string,    // 可在浏览器中执行的 HTML
  curl: string[],  // 等效的 cURL 命令
}
```

---

## 📋 使用流程

### 方式 1: 从零创建工作流（推荐）

```markdown
1. 向用户询问必要信息
   - 工作空间 ID (spaceId) - 必填
   - 工作流名称 (name) - 必填
   - 工作流描述 (description) - 可选

2. 使用 workflowBuilder 创建工作流配置
   - 参考 utils/workflowBuilder.ts 中的 WorkflowBuilder 类
   - 使用 addStartNode, addNode, addEndNode 等方法
   - 使用 connect 方法建立节点连接

3. 生成浏览器执行工具
   - 使用 utils/browserExecutor.ts 中的 generateHtmlPage
   - 生成包含 API 请求序列的 HTML
   - 使用 Write 工具保存为 .html 文件

4. 提供执行说明
   - 告知用户在已登录的 Nuwax 网站打开 HTML
   - 用户执行后返回结果
   - 根据返回的 workflowId 提供预览链接

5. 完成后提供工作流预览链接
   - 格式: /space/{spaceId}/workflow/{workflowId}
```

### 方式 2: 直接使用 API（需认证）

```markdown
⚠️ 注意：智能体环境无登录状态，无法直接调用 API

如需直接调用，请先生成浏览器执行工具（方式 1）
```

---

## 📦 文件读取规则

| 文件 | 读取时机 |
|------|----------|
| `IMPLEMENTATION_GUIDE.md` | **首先阅读** - 了解如何正确使用本技能 |
| `references/node-catalog.md` | 需要了解特定节点配置时 |
| `references/workflow-patterns.md` | 需要参考常见模式时 |
| `references/data-structures.md` | 需要了解数据结构细节时 |
| `references/api-integration.md` | 需要查看 API 详情时 |
| `examples/*.json` | 需要完整示例参考时 |

## ⚠️ 重要提示

**在使用本技能之前，请先阅读 `IMPLEMENTATION_GUIDE.md`**

该指南提供了：
- 标准工作流程
- 代码示例
- 常见节点创建方法
- 错误处理建议
- 调试技巧

---

## � 节点类型速查

### 核心节点

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `Start` | 入口 | `inputArgs` 定义输入参数 |
| `End` | 出口 | `outputArgs` 定义返回值 |
| `LLM` | AI 调用 | `modelId`, `skillComponentConfigs` |
| `Knowledge` | 知识库 | `knowledgeBaseConfigs`, `searchStrategy` |

### 分支逻辑

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `Condition` | 条件分支 | `conditionBranchConfigs` |
| `IntentRecognition` | 意图识别 | `intentConfigs` |

### 数据处理

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `Code` | 代码执行 | `inputArgs`, `outputArgs` |
| `Variable` | 变量操作 | `configType` |
| `VariableAggregation` | 变量聚合 | `aggregationStrategy` |

### 外部集成

| 类型 | 用途 | 关键配置 |
|------|------|----------|
| `HTTPRequest` | HTTP 调用 | URL, method, headers |
| `Plugin` | 插件调用 | 插件 ID |
| `MCP` | MCP 服务 | MCP 配置 |

---

## � 最佳实践

1. **始终使用系统工具**: 不要手动生成节点 ID，使用 `node.createNodeConfig`
2. **先创建后连接**: 先创建所有节点，再建立连接关系
3. **保存前验证**: 确保所有 `nextNodeIds` 指向有效的节点
4. **使用浏览器执行**: 认证问题通过生成浏览器脚本解决
5. **提供预览链接**: 保存成功后返回工作流编辑器链接

---

## 🔗 相关资源

- **节点目录**: `references/node-catalog.md`
- **工作流模式**: `references/workflow-patterns.md`
- **数据结构**: `references/data-structures.md`
- **API 集成**: `references/api-integration.md`
