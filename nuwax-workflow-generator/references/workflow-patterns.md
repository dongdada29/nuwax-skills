# 工作流模式 - Workflow Patterns

> 7 种常见工作流模式及完整配置示例

## 模式 1: 简单 LLM 对话

**场景**: 基础 AI 问答，无复杂逻辑

```
Start → LLM → End
```

```json
{
  "nodes": [
    {
      "id": 1,
      "name": "开始",
      "type": "Start",
      "nextNodeIds": [2],
      "nodeConfig": {
        "inputArgs": [
          {
            "key": "question",
            "name": "问题",
            "dataType": "String",
            "require": true
          }
        ]
      }
    },
    {
      "id": 2,
      "name": "AI 回答",
      "type": "LLM",
      "nextNodeIds": [3],
      "nodeConfig": {
        "modelId": null,
        "outputArgs": [
          { "key": "text", "dataType": "String", "systemVariable": true }
        ]
      }
    },
    {
      "id": 3,
      "name": "结束",
      "type": "End",
      "nextNodeIds": [],
      "nodeConfig": {
        "outputArgs": [{ "key": "answer", "dataType": "String" }]
      }
    }
  ]
}
```

---

## 模式 2: 知识库问答 (RAG)

**场景**: 基于企业知识库的智能问答

```
Start → Knowledge → LLM → End
```

```json
{
  "nodes": [
    {
      "id": 1,
      "name": "开始",
      "type": "Start",
      "nextNodeIds": [2],
      "nodeConfig": {
        "inputArgs": [{ "key": "query", "name": "查询", "dataType": "String" }]
      }
    },
    {
      "id": 2,
      "name": "知识检索",
      "type": "Knowledge",
      "nextNodeIds": [3],
      "nodeConfig": {
        "knowledgeBaseConfigs": [],
        "searchStrategy": "MIXED",
        "maxRecallCount": 5,
        "matchingDegree": 0.5,
        "outputArgs": [
          {
            "key": "result",
            "dataType": "Array_String",
            "systemVariable": true
          }
        ]
      }
    },
    {
      "id": 3,
      "name": "AI 回答",
      "type": "LLM",
      "nextNodeIds": [4],
      "nodeConfig": {
        "outputArgs": [
          { "key": "text", "dataType": "String", "systemVariable": true }
        ]
      }
    },
    {
      "id": 4,
      "name": "结束",
      "type": "End",
      "nextNodeIds": [],
      "nodeConfig": { "outputArgs": [] }
    }
  ]
}
```

---

## 模式 3: 条件路由

**场景**: 根据用户输入或变量条件执行不同流程

```
Start → Condition ─┬─ [满足条件] → 处理A → End
                   └─ [否则] → 处理B → End
```

```json
{
  "nodes": [
    {
      "id": 1,
      "name": "开始",
      "type": "Start",
      "nextNodeIds": [2],
      "nodeConfig": { "inputArgs": [] }
    },
    {
      "id": 2,
      "name": "条件判断",
      "type": "Condition",
      "nextNodeIds": [],
      "nodeConfig": {
        "conditionBranchConfigs": [
          {
            "uuid": "branch-if",
            "branchType": "IF",
            "conditionType": "AND",
            "conditionArgs": [],
            "nextNodeIds": [3]
          },
          {
            "uuid": "branch-else",
            "branchType": "ELSE",
            "conditionArgs": [],
            "nextNodeIds": [4]
          }
        ]
      }
    },
    {
      "id": 3,
      "name": "处理分支A",
      "type": "LLM",
      "nextNodeIds": [5],
      "nodeConfig": {}
    },
    {
      "id": 4,
      "name": "处理分支B",
      "type": "LLM",
      "nextNodeIds": [5],
      "nodeConfig": {}
    },
    {
      "id": 5,
      "name": "结束",
      "type": "End",
      "nextNodeIds": [],
      "nodeConfig": {}
    }
  ]
}
```

---

## 模式 4: 意图识别路由

**场景**: 智能客服，根据用户意图分流

```
Start → IntentRecognition ─┬─ [咨询] → 咨询流程
                           ├─ [投诉] → 投诉流程
                           └─ [其他] → 通用回复
```

```json
{
  "nodes": [
    {
      "id": 1,
      "name": "开始",
      "type": "Start",
      "nextNodeIds": [2]
    },
    {
      "id": 2,
      "name": "意图识别",
      "type": "IntentRecognition",
      "nextNodeIds": [],
      "nodeConfig": {
        "intentConfigs": [
          { "uuid": "i1", "intent": "产品咨询", "nextNodeIds": [3] },
          { "uuid": "i2", "intent": "投诉建议", "nextNodeIds": [4] },
          { "uuid": "i3", "intent": "其他问题", "nextNodeIds": [5] }
        ]
      }
    },
    { "id": 3, "name": "咨询处理", "type": "LLM", "nextNodeIds": [6] },
    { "id": 4, "name": "投诉处理", "type": "LLM", "nextNodeIds": [6] },
    { "id": 5, "name": "通用回复", "type": "LLM", "nextNodeIds": [6] },
    { "id": 6, "name": "结束", "type": "End", "nextNodeIds": [] }
  ]
}
```

---

## 模式 5: 批量处理 (循环)

**场景**: 遍历数组，对每个元素执行相同操作

```
Start → Loop ─┬─ LoopStart → 处理 → LoopEnd ─┘
              └──────────────────────────────→ End
```

---

## 模式 6: API + AI 处理

**场景**: 获取外部数据，用 AI 分析

```
Start → HTTPRequest → LLM → End
```

```json
{
  "nodes": [
    { "id": 1, "name": "开始", "type": "Start", "nextNodeIds": [2] },
    {
      "id": 2,
      "name": "获取数据",
      "type": "HTTPRequest",
      "nextNodeIds": [3],
      "nodeConfig": {
        "outputArgs": [
          { "key": "response", "dataType": "Object", "systemVariable": true }
        ]
      }
    },
    {
      "id": 3,
      "name": "AI 分析",
      "type": "LLM",
      "nextNodeIds": [4],
      "nodeConfig": {}
    },
    { "id": 4, "name": "结束", "type": "End", "nextNodeIds": [] }
  ]
}
```

---

## 模式 7: 多步骤 Agent

**场景**: 复杂任务，分步执行

```
Start → LLM(分析) → Plugin(执行) → LLM(总结) → End
```

```json
{
  "nodes": [
    { "id": 1, "name": "开始", "type": "Start", "nextNodeIds": [2] },
    { "id": 2, "name": "任务分析", "type": "LLM", "nextNodeIds": [3] },
    { "id": 3, "name": "执行操作", "type": "Plugin", "nextNodeIds": [4] },
    { "id": 4, "name": "结果总结", "type": "LLM", "nextNodeIds": [5] },
    { "id": 5, "name": "结束", "type": "End", "nextNodeIds": [] }
  ]
}
```

---

## 选择模式指南

| 需求特征       | 推荐模式 |
| -------------- | -------- |
| 简单问答       | 模式 1   |
| 需要企业知识   | 模式 2   |
| 需要条件判断   | 模式 3   |
| 多类型用户意图 | 模式 4   |
| 批量数据处理   | 模式 5   |
| 需要外部 API   | 模式 6   |
| 多步骤复杂任务 | 模式 7   |

---

## 使用工具创建工作流

### 使用 WorkflowBuilder

```typescript
import { WorkflowBuilder } from '../utils/workflowBuilder';

// 创建工作流
Builder.createNew(
const builder = Workflow  123,           // spaceId
  '智能客服',     // name
  '基于知识库的客服系统'  // description
);

// 添加节点
builder.addStartNode([{ key: 'message', name: '用户消息', dataType: 'String' }]);
const intent = builder.addIntentRecognitionNode('意图识别');
const knowledge = builder.addKnowledgeNode('知识检索');
const llm = builder.addLLMNode('AI 回复');
builder.addEndNode([{ key: 'response', name: '回复', dataType: 'String' }]);

// 建立连接
builder.connect(1001, intent.id);
builder.connect(intent.id, knowledge.id);
builder.connect(knowledge.id, llm.id);
builder.connect(llm.id, 1002);

// 构建配置
const config = builder.build();
console.log(config);
```

### 使用 NodeConfigFactory

```typescript
import { createNode, createNodeConfig } from '../utils/nodeConfigFactory';

// 创建 LLM 节点
const llmNode = createNode(
  workflowId,    // 工作流 ID
  'LLM',         // 节点类型
  'AI 回答',     // 节点名称
  { x: 300, y: 200 },  // 位置
  { modelId: 1 }  // 配置选项
);

// 创建条件分支节点
const condition = createNode(
  workflowId,
  'Condition',
  '条件判断',
  { x: 300, y: 200 },
  {
    conditionBranchConfigs: [
      { branchType: 'IF', nextNodeIds: [target1] },
      { branchType: 'ELSE', nextNodeIds: [target2] }
    ]
  }
);
```

### 使用 BrowserExecutor 生成执行脚本

```typescript
import { generateBrowserScript, generateHtmlPage } from '../utils/browserExecutor';

const operations = [
  {
    type: 'createWorkflow',
    params: { spaceId: 123, name: '测试工作流', description: '测试' }
  },
  {
    type: 'addNode',
    params: { workflowId: 0, type: 'LLM', name: 'AI 节点', extension: { x: 100, y: 100 } }
  },
  {
    type: 'saveWorkflow',
    params: { workflowId: 0, workflowConfig: {} }
  }
];

// 生成浏览器脚本
const script = generateBrowserScript(operations, { baseUrl: 'https://nuwax.example.com' });
console.log(script);

// 生成可执行的 HTML 页面
const html = generateHtmlPage('创建测试工作流', operations);
console.log(html);
```

---

## 完整示例: 创建知识库问答工作流

```typescript
import { WorkflowBuilder } from '../utils/workflowBuilder';
import { generateHtmlPage } from '../utils/browserExecutor';

async function createRAGWorkflow() {
  // 1. 构建工作流
  const builder = WorkflowBuilder.createNew(123, '知识库问答', 'RAG 工作流');

  builder.addStartNode([{ key: 'query', name: '查询', dataType: 'String' }]);
  const knowledge = builder.addKnowledgeNode('知识检索', 101);
  const llm = builder.addLLMNode('AI 回答', 1);
  builder.addEndNode([{ key: 'answer', name: '答案', dataType: 'String' }]);

  builder.connect(1001, knowledge.id);
  builder.connect(knowledge.id, llm.id);
  builder.connect(llm.id, 1002);

  const config = builder.build();

  // 2. 生成执行脚本
  const operations = [
    { type: 'createWorkflow', params: { spaceId: 123, name: '知识库问答', description: 'RAG' } },
    { type: 'saveWorkflow', params: { workflowId: 0, workflowConfig: config } }
  ];

  const html = generateHtmlPage('创建知识库问答工作流', operations);

  return { config, html };
}
```
