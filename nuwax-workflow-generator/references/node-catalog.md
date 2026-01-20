# 节点目录 - Node Catalog

> 26 种工作流节点的完整参考

## 流程控制节点

### Start (开始)

**用途**: 工作流入口，定义输入参数

```typescript
{
  type: "Start",
  nodeConfig: {
    inputArgs: [
      {
        key: "user_input",
        name: "用户输入",
        dataType: "String",
        require: true
      }
    ]
  }
}
```

**关键配置**:

- `inputArgs`: 工作流输入参数数组

---

### End (结束)

**用途**: 工作流出口，定义返回值

```typescript
{
  type: "End",
  nodeConfig: {
    outputArgs: [...],
    returnType: "VARIABLE" // 或 "DIRECT"
  }
}
```

---

### Output (过程输出)

**用途**: 中间结果输出，不结束流程

---

## AI 能力节点

### LLM (大模型)

**用途**: 调用大语言模型进行推理

```typescript
{
  type: "LLM",
  nodeConfig: {
    modelId: 123,                    // 模型 ID
    skillComponentConfigs: [],       // 挂载的技能组件
    inputArgs: [],
    outputArgs: [
      {
        key: "text",
        name: "text",
        dataType: "String",
        systemVariable: true
      }
    ]
  }
}
```

**典型场景**:

- 智能问答
- 内容生成
- 意图分析
- 文本摘要

---

## 分支逻辑节点

### Condition (条件分支)

**用途**: 根据条件表达式路由到不同分支

```typescript
{
  type: "Condition",
  nodeConfig: {
    conditionBranchConfigs: [
      {
        uuid: "branch-if",
        branchType: "IF",
        conditionType: "AND",
        conditionArgs: [
          {
            firstArg: { bindValue: "{{变量}}" },
            compareType: "EQUAL",
            secondArg: { bindValue: "目标值" }
          }
        ],
        nextNodeIds: [102]
      },
      {
        uuid: "branch-else",
        branchType: "ELSE",
        conditionArgs: [],
        nextNodeIds: [103]
      }
    ]
  }
}
```

**比较类型**:

- `EQUAL`, `NOT_EQUAL`
- `GREATER_THAN`, `LESS_THAN`
- `CONTAINS`, `NOT_CONTAINS`
- `IS_NULL`, `NOT_NULL`
- `MATCH_REGEX`

---

### IntentRecognition (意图识别)

**用途**: AI 识别用户意图并路由

```typescript
{
  type: "IntentRecognition",
  nodeConfig: {
    intentConfigs: [
      {
        uuid: "intent-1",
        intent: "咨询价格",
        description: "用户询问产品价格",
        nextNodeIds: [102]
      },
      {
        uuid: "intent-2",
        intent: "技术支持",
        description: "用户需要技术帮助",
        nextNodeIds: [103]
      }
    ]
  }
}
```

---

## 循环节点

### Loop (循环)

**用途**: 循环处理数组或执行固定次数

```typescript
{
  type: "Loop",
  shape: "loop-node",
  nodeConfig: {
    loopType: "ARRAY_LOOP",    // 或 "SPECIFY_TIMES_LOOP"
    inputArgs: [],
    outputArgs: [],
    variableArgs: [],
    extension: {
      width: 600,
      height: 300
    }
  },
  innerNodes: [...],           // 包含 LoopStart 和 LoopEnd
  innerStartNodeId: 1001,
  innerEndNodeId: 1002
}
```

**loopType 选项**:

- `ARRAY_LOOP`: 遍历数组
- `SPECIFY_TIMES_LOOP`: 固定次数

---

### LoopBreak / LoopContinue

**用途**: 控制循环流程

---

## 数据处理节点

### Variable (变量)

**用途**: 设置或操作变量

```typescript
{
  type: "Variable",
  nodeConfig: {
    configType: "SET_VARIABLE",
    inputArgs: [...],
    outputArgs: [
      { key: "isSuccess", dataType: "Boolean", systemVariable: true }
    ]
  }
}
```

---

### VariableAggregation (变量聚合)

**用途**: 聚合多个分支的变量

```typescript
{
  type: "VariableAggregation",
  nodeConfig: {
    aggregationStrategy: "FIRST",  // FIRST, LAST, ALL
    variableGroups: [...],
    inputArgs: [],
    outputArgs: []
  }
}
```

---

### Code (代码)

**用途**: 执行自定义 JavaScript/Python 代码

```typescript
{
  type: "Code",
  nodeConfig: {
    inputArgs: [...],
    outputArgs: [...]
  }
}
```

---

### TextProcessing (文本处理)

**用途**: 字符串处理操作

---

## 外部集成节点

### HTTPRequest (网络请求)

**用途**: 调用外部 HTTP API

```typescript
{
  type: "HTTPRequest",
  nodeConfig: {
    inputArgs: [],
    outputArgs: [
      { key: "response", dataType: "Object", systemVariable: true }
    ]
  }
}
```

---

### Plugin (插件)

**用途**: 调用已注册的插件

---

### Workflow (子工作流)

**用途**: 嵌套调用其他工作流

---

### MCP (MCP 服务)

**用途**: 调用 Model Context Protocol 服务

---

## 知识能力节点

### Knowledge (知识库)

**用途**: 从知识库检索相关内容

```typescript
{
  type: "Knowledge",
  nodeConfig: {
    knowledgeBaseConfigs: [{ knowledgeBaseId: 123 }],
    searchStrategy: "MIXED",   // MIXED, VECTOR, KEYWORD
    maxRecallCount: 5,
    matchingDegree: 0.5,
    outputArgs: [
      { key: "result", dataType: "Array_String", systemVariable: true }
    ]
  }
}
```

---

### DocumentExtraction (文档提取)

**用途**: 从上传的文档中提取内容

---

### LongTermMemory (长期记忆)

**用途**: 存储和检索对话历史

---

## 交互节点

### QA (问答)

**用途**: 等待用户输入

```typescript
{
  type: "QA",
  nodeConfig: {
    answerType: "SELECT",  // 或 "TEXT"
    options: [
      { uuid: "opt-1", index: 0, content: "选项1", nextNodeIds: [] }
    ],
    outputArgs: [
      { key: "answer", dataType: "String", systemVariable: true }
    ]
  }
}
```

---

## 数据库节点

### TableDataQuery (数据查询)

```typescript
{
  type: "TableDataQuery",
  nodeConfig: {
    tableId: 123,
    conditionType: "AND",
    conditionArgs: [...],
    inputArgs: [],
    outputArgs: []
  }
}
```

### TableDataAdd / TableDataUpdate / TableDataDelete / TableSQL

类似结构，用于增删改和自定义 SQL
