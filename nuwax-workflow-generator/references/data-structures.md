# 数据结构参考 - Data Structures

> Nuwax V3 工作流 API 数据结构定义
> 对齐源码：`src/services/workflow.ts`、`src/types/interfaces/graph.ts`

## IgetDetails（API 保存接口根结构）

`POST /api/workflow/save` 接收的完整工作流配置：

```typescript
interface IgetDetails {
  id: number;                          // 工作流 ID（新建时为 0）
  spaceId: number;                     // 工作空间 ID
  name: string;                        // 工作流名称
  description: string;                 // 工作流描述
  icon: string;                        // 图标
  nodes: ChildNode[];                  // 所有节点列表
  startNode: ChildNode;                // 开始节点
  endNode: ChildNode;                  // 结束节点
  inputArgs: InputAndOutConfig[];      // 输入参数（与 startNode.nodeConfig.inputArgs 一致）
  outputArgs: InputAndOutConfig[];     // 输出参数（与 endNode.nodeConfig.outputArgs 一致）
  publishStatus: string;               // 发布状态
  extension: { size: number };         // 扩展信息
  editVersion?: number;                // 编辑版本号（用于版本冲突检测）
  workflowType?: string;               // 流类型：'Workflow' | 'AgentFlow'
  publishDate?: string;                // 发布日期
  modified?: string;                   // 修改时间
  category?: string;                   // 发布分类
  scope?: string;                      // 发布范围
}
```

---

## ISaveWorkflowParams（保存请求参数）

```typescript
interface ISaveWorkflowParams {
  workflowConfig: IgetDetails;
}
```

**调用方式：**
```
POST /api/workflow/save
Body: { workflowConfig: IgetDetails }
Response: { code: '0000', data: number }  // data 为新版本号
```

---

## ChildNode（节点结构）

```typescript
interface ChildNode {
  id: number;                          // 节点 ID（唯一）
  name: string;                        // 节点名称
  description: string;                 // 节点描述
  workflowId: number;                  // 所属工作流 ID
  type: NodeTypeEnum;                  // 节点类型
  shape: NodeShapeEnum;                // 形状：'general-Node' | 'loop-node'
  icon: string;                        // 图标
  nodeConfig: NodeConfig;              // 节点配置
  nextNodeIds?: number[] | null;       // 下游节点 ID 列表
  nextNodes?: number[] | null;         // 下游节点（旧字段）
  preNodes?: number[] | null;          // 上游节点
  innerNodes?: ChildNode[] | null;     // 循环节点内部节点
  innerStartNodeId?: number | null;    // 循环内部开始节点 ID
  innerEndNodeId?: number | null;      // 循环内部结束节点 ID
  loopNodeId?: number;                 // 所属循环节点 ID
  typeId?: number;                     // 关联类型 ID（知识库、插件等）
  unreachableNextNodeIds?: number[] | null;
  modified?: string;
  created?: string;
}
```

---

## NodeTypeEnum（节点类型枚举）

```typescript
enum NodeTypeEnum {
  // === 核心节点 ===
  Start = 'Start',                     // 开始
  End = 'End',                         // 结束
  LLM = 'LLM',                        // AI 推理
  Code = 'Code',                       // 代码执行

  // === 逻辑控制 ===
  Condition = 'Condition',             // 条件分支
  IntentRecognition = 'IntentRecognition', // 意图识别
  Loop = 'Loop',                       // 循环
  LoopBreak = 'LoopBreak',             // 终止循环
  LoopContinue = 'LoopContinue',       // 继续循环
  LoopStart = 'LoopStart',             // 循环开始
  LoopEnd = 'LoopEnd',                 // 循环结束
  LoopCondition = 'LoopCondition',     // 循环条件
  Interval = 'Interval',               // 间隔/暂停

  // === 数据处理 ===
  Variable = 'Variable',               // 变量操作
  VariableAggregation = 'VariableAggregation', // 变量聚合
  TextProcessing = 'TextProcessing',   // 文本处理

  // === 外部集成 ===
  HTTPRequest = 'HTTPRequest',         // HTTP 请求
  Knowledge = 'Knowledge',             // 知识库
  DocumentExtraction = 'DocumentExtraction', // 文档提取
  Plugin = 'Plugin',                   // 插件
  MCP = 'Mcp',                         // MCP 服务
  QA = 'QA',                           // 问答

  // === 数据库操作 ===
  TableDataAdd = 'TableDataAdd',       // 数据新增
  TableDataDelete = 'TableDataDelete', // 数据删除
  TableDataUpdate = 'TableDataUpdate', // 数据更新
  TableDataQuery = 'TableDataQuery',   // 数据查询
  TableSQL = 'TableSQL',               // SQL 自定义

  // === 流程嵌套 ===
  Workflow = 'Workflow',               // 子工作流
  Output = 'Output',                   // 过程输出
  LongTermMemory = 'LongTermMemory',   // 长期记忆

  // === AgentFlow 专用 ===
  Agent = 'Agent',                     // 智能体
  EvalGate = 'EvalGate',               // 评估验证
  HumanInteraction = 'HumanInteraction', // 人类介入
  ExternalConnector = 'ExternalConnector', // 三方平台连接器
}
```

---

## NodeConfig（节点配置）

节点配置按类型不同包含不同字段：

```typescript
interface NodeConfig {
  // === 通用字段 ===
  extension?: Extension;               // 位置和大小
  exceptionHandleConfig?: ExceptionHandleConfig; // 异常处理
  inputArgs?: InputAndOutConfig[];     // 输入参数
  outputArgs?: InputAndOutConfig[];    // 输出参数

  // === LLM 节点 ===
  modelId?: number;                    // 模型 ID
  skillComponentConfigs?: any[];       // 技能组件配置

  // === Condition 节点 ===
  conditionBranchConfigs?: ConditionBranchConfig[]; // 分支配置

  // === IntentRecognition 节点 ===
  intentConfigs?: IntentConfig[];      // 意图配置

  // === Loop 节点 ===
  loopType?: 'ARRAY_LOOP' | 'SPECIFY_TIMES_LOOP';
  variableArgs?: any[];

  // === Knowledge 节点 ===
  knowledgeBaseConfigs?: any[];        // 知识库配置
  searchStrategy?: 'MIXED' | 'VECTOR' | 'KEYWORD';
  maxRecallCount?: number;
  matchingDegree?: number;

  // === QA 节点 ===
  answerType?: 'TEXT' | 'SELECT';
  options?: QAOption[];

  // === Variable 节点 ===
  configType?: 'SET_VARIABLE';

  // === VariableAggregation 节点 ===
  aggregationStrategy?: 'FIRST' | 'LAST' | 'ALL';
  variableGroups?: any[];

  // === 数据库节点 ===
  tableId?: number;
  conditionType?: 'AND' | 'OR';
  conditionArgs?: any[];

  // === HTTPRequest 节点 ===
  httpMethod?: string;
  url?: string;
  headers?: any[];
  body?: any[];

  // === MCP 节点 ===
  mcpId?: number;
  toolName?: string;
}
```

---

## InputAndOutConfig（输入/输出参数）

```typescript
interface InputAndOutConfig {
  key: string;                         // 参数键
  name: string;                        // 参数名称
  displayName?: string;                // 显示名称
  description?: string;                // 描述
  dataType: DataTypeEnum;              // 数据类型
  originDataType?: string;             // 原始数据类型
  require?: boolean;                   // 是否必填
  enable?: boolean;                    // 是否启用
  systemVariable?: boolean;            // 是否系统变量
  bindValueType?: 'Input' | 'Reference'; // 绑定类型
  bindValue?: string;                  // 绑定值
  subArgs?: InputAndOutConfig[];       // 子参数
  children?: InputAndOutConfig[];
}
```

---

## DataTypeEnum（数据类型）

```typescript
enum DataTypeEnum {
  String = 'String',
  Integer = 'Integer',
  Number = 'Number',
  Boolean = 'Boolean',
  Object = 'Object',
  Array_String = 'Array_String',
  Array_Integer = 'Array_Integer',
  Array_Object = 'Array_Object',
  File = 'File',
  File_Image = 'File_Image',
  // ... 更多文件类型
}
```

---

## Extension（节点位置）

```typescript
interface Extension {
  x: number;                           // X 坐标
  y: number;                           // Y 坐标
  width?: number;                      // 宽度（循环节点需要）
  height?: number;                     // 高度（循环节点需要）
}
```

---

## ConditionBranchConfig（条件分支）

```typescript
interface ConditionBranchConfig {
  uuid: string;                        // 分支唯一 ID
  branchType: 'IF' | 'ELSE_IF' | 'ELSE';
  conditionType: 'AND' | 'OR';
  conditionArgs: ConditionArg[];
  nextNodeIds: number[];               // 分支下游节点
}

interface ConditionArg {
  firstArg: BindConfig;                // 左操作数
  compareType: CompareTypeEnum;        // 比较类型
  secondArg: BindConfig;               // 右操作数
}
```

---

## ExceptionHandleConfig（异常处理）

```typescript
interface ExceptionHandleConfig {
  retryCount: number;                  // 重试次数
  timeout: number;                     // 超时时间（秒）
  exceptionHandleType: 'INTERRUPT' | 'SPECIFIC_CONTENT' | 'EXECUTE_EXCEPTION_FLOW';
  specificContent?: any;
  exceptionHandleNodeIds?: number[];   // 异常处理节点
}
```

---

## 参考源码位置

| 结构 | 源码文件 |
|------|----------|
| IgetDetails | `src/services/workflow.ts` |
| ChildNode | `src/types/interfaces/graph.ts` |
| NodeTypeEnum | `src/types/enums/common.ts` |
| NodeConfig | `src/types/interfaces/node.ts` |
| WorkflowDataV3（前端内部） | `src/pages/Antv-X6/v3/types/interfaces.ts` |
| 默认配置工厂 | `src/pages/Antv-X6/v3/utils/nodeDefaultConfigFactory.ts` |
