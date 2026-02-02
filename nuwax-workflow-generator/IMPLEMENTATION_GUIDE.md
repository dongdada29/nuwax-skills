# Workflow Generator Implementation Guide

> 智能体实际使用指南 - 如何正确调用本技能的工具函数

## 核心原则

1. **不要直接调用 API** - 智能体环境无登录状态
2. **生成浏览器执行工具** - 创建 HTML 让用户在已登录状态执行
3. **使用工具函数** - 从 `utils/` 目录导入并使用，不要手动生成 JSON

## 标准工作流程

### Step 1: 询问用户必要信息

```
请提供以下信息以创建工作流：

1. 工作空间 ID (Workspace ID) - 必填
   [输入您的工作空间 ID]

2. 工作流名称 - 可选
   [输入工作流名称，默认为"自动生成工作流"]

3. 工作流描述 - 可选
   [输入工作流描述]
```

**重要**: 如果用户未提供工作空间 ID，必须主动询问。

### Step 2: 使用 WorkflowBuilder 构建配置

从 `utils/workflowBuilder.ts` 导入 `WorkflowBuilder`：

```typescript
import { WorkflowBuilder } from './utils/workflowBuilder';

// 创建构建器实例
const builder = new WorkflowBuilder(
  0,  // workflowId（临时ID，创建时会由系统分配）
  spaceId,  // 用户提供的工作空间ID
  name,     // 用户提供的工作流名称
  description  // 用户提供的工作流描述
);

// 添加开始节点
builder.addStartNode([
  { key: 'input', name: '输入', dataType: 'String' }
]);

// 添加中间节点
const llmNode = builder.addLLMNode('AI分析', 1);
const codeNode = builder.addNode('Code', '数据处理');

// 添加结束节点
builder.addEndNode([
  { key: 'output', name: '输出', dataType: 'String' }
]);

// 建立连接
builder.connect(1001, llmNode.id);  // Start → LLM
builder.connect(llmNode.id, codeNode.id);  // LLM → Code
builder.connect(codeNode.id, 1002);  // Code → End

// 获取配置
const workflowConfig = builder.toSavePayload();
```

### Step 3: 生成浏览器执行工具

从 `utils/browserExecutor.ts` 导入并使用：

```typescript
import { generateHtmlPage, ApiOperation } from './utils/browserExecutor';

// 定义 API 操作序列
const operations: ApiOperation[] = [
  {
    type: 'createWorkflow',
    params: {
      spaceId: 752,
      name: '智能识图分析工作流',
      description: '智能图片分析工作流',
      icon: ''
    }
  }
];

// 生成 HTML
const html = generateHtmlPage(
  '识图工作流部署',
  operations,
  { baseUrl: '' }  // 空字符串表示使用当前域名
);

// 使用 Write 工具保存
await Write({
  content: html,
  filePath: 'workflow-executor.html'
});
```

### Step 4: 提供执行说明

```
✅ 工作流配置已生成！

**执行步骤：**
1. 在 Nuwax 网站（已登录状态）中打开 workflow-executor.html
2. 页面会自动执行创建工作流的 API 请求
3. 点击"复制结果"按钮
4. 将结果粘贴返回给我

**文件位置：** workflow-executor.html
```

### Step 5: 处理用户返回结果

用户返回结果示例：

```json
[
  {
    "step": "创建工作流",
    "status": "success",
    "data": {
      "code": "0000",
      "data": 1270
    }
  }
]
```

解析并完成：

```typescript
const workflowId = results[0].data.data;
console.log(`✅ 工作流创建成功！ID: ${workflowId}`);

// 提供预览链接
console.log(`🔗 工作流预览: /space/${spaceId}/workflow/${workflowId}`);
```

## 完整示例

### 示例 1: 创建简单对话工作流

```typescript
// 1. 询问用户信息
const spaceId = 752;
const name = "简单对话工作流";
const description = "基础AI问答";

// 2. 使用 WorkflowBuilder
const builder = new WorkflowBuilder(0, spaceId, name, description);
builder.addStartNode([{ key: 'question', name: '问题', dataType: 'String' }]);
const llmNode = builder.addLLMNode('AI回答', 1);
builder.addEndNode([{ key: 'answer', name: '答案', dataType: 'String' }]);

builder.connect(1001, llmNode.id);
builder.connect(llmNode.id, 1002);

// 3. 生成浏览器执行工具
const operations: ApiOperation[] = [
  {
    type: 'createWorkflow',
    params: { spaceId, name, description, icon: '' }
  }
];

const html = generateHtmlPage('创建简单对话工作流', operations);
await Write({ content: html, filePath: 'simple-chat.html' });

// 4. 告知用户执行
```

### 示例 2: 创建知识库问答工作流

```typescript
// 1. 用户信息
const spaceId = 752;
const knowledgeBaseId = 123;

// 2. 使用 WorkflowBuilder
const builder = new WorkflowBuilder(0, spaceId, '知识库问答', '基于知识库的智能问答');
builder.addStartNode([{ key: 'query', name: '查询', dataType: 'String' }]);
const knowledgeNode = builder.addKnowledgeNode('知识检索', knowledgeBaseId);
const llmNode = builder.addLLMNode('AI回答', 1);
builder.addEndNode([{ key: 'answer', name: '答案', dataType: 'String' }]);

builder.connect(1001, knowledgeNode.id);
builder.connect(knowledgeNode.id, llmNode.id);
builder.connect(llmNode.id, 1002);

// 3. 生成 HTML
const html = generateHtmlPage('知识库问答工作流', [{
  type: 'createWorkflow',
  params: {
    spaceId,
    name: '知识库问答',
    description: '基于知识库的智能问答',
    icon: ''
  }
}]);

await Write({ content: html, filePath: 'knowledge-workflow.html' });
```

## 常见节点创建方法

```typescript
// LLM 节点
builder.addLLMNode(name, modelId, prompt);

// 知识库节点
builder.addKnowledgeNode(name, knowledgeBaseId);

// 条件分支节点
builder.addConditionNode(name, [
  { condition: 'input == "yes"', targetId: node1.id },
  { condition: 'input == "no"', targetId: node2.id }
]);

// 代码节点
builder.addCodeNode(name, 
  [{ key: 'input1', name: '输入1', dataType: 'String' }],
  [{ key: 'output1', name: '输出1', dataType: 'String' }]
);

// HTTP 请求节点
builder.addHTTPRequestNode(name, url, method);

// 变量节点
builder.addVariableNode(name, 'SET_VARIABLE');

// 循环节点
builder.addLoopNode(name, 'ARRAY_LOOP');
```

## 注意事项

1. **节点 ID** - Start 节点固定为 1001，End 节点固定为 1002
2. **连接顺序** - 先创建所有节点，再建立连接
3. **HTML 保存** - 使用 Write 工具，content 参数必须是完整的 HTML 字符串
4. **错误处理** - 如果用户返回结果包含错误，提供解决建议

## 调试技巧

如果遇到问题：

1. 检查 `WorkflowBuilder` 的配置是否正确
2. 确认 `generateHtmlPage` 的参数格式
3. 验证生成的 HTML 是否包含正确的 API 请求
4. 查看用户返回的错误信息并提供帮助
