# 数据结构参考 - Data Structures

> WorkflowDataV3 核心数据结构定义

## WorkflowDataV3

工作流根结构：

```typescript
interface WorkflowDataV3 {
  workflowId: number; // 工作流 ID
  nodes: ChildNode[]; // 节点列表
  edges: EdgeV3[]; // 边列表
  systemVariables?: InputAndOutConfig[]; // 系统变量
  lastSavedVersion?: string; // 版本号
  isDirty?: boolean; // 是否有未保存更改
  modified?: string; // 最后修改时间
  metadata?: WorkflowMetadataV3; // 元数据
}
```

---

## ChildNode

节点结构：

```typescript
interface ChildNode {
  id: number; // 节点 ID (唯一)
  name: string; // 节点名称
  description: string; // 节点描述
  workflowId: number; // 所属工作流 ID
  type: NodeTypeEnum; // 节点类型
  shape: NodeShapeEnum; // 形状 (general-Node | loop-node)
  icon: string; // 图标
  nextNodeIds: number[]; // 下游节点 ID 列表
  preNodes: any[]; // 上游节点
  nodeConfig: NodeConfig; // 节点配置

  // 循环节点专用
  loopNodeId?: number; // 所属循环节点 ID
  innerNodes?: ChildNode[]; // 内部节点
  innerStartNodeId?: number; // 内部开始节点 ID
  innerEndNodeId?: number; // 内部结束节点 ID
}
```

---

## NodeConfig

节点配置（按类型不同包含不同字段）：

```typescript
interface NodeConfig {
  extension?: Extension; // 位置和大小
  exceptionHandleConfig?: any; // 异常处理配置
  inputArgs?: InputAndOutConfig[]; // 输入参数
  outputArgs?: InputAndOutConfig[]; // 输出参数

  // LLM 节点
  modelId?: number;
  skillComponentConfigs?: any[];

  // Condition 节点
  conditionBranchConfigs?: ConditionBranchConfig[];

  // IntentRecognition 节点
  intentConfigs?: IntentConfig[];

  // Loop 节点
  loopType?: 'ARRAY_LOOP' | 'SPECIFY_TIMES_LOOP';
  variableArgs?: any[];

  // Knowledge 节点
  knowledgeBaseConfigs?: any[];
  searchStrategy?: 'MIXED' | 'VECTOR' | 'KEYWORD';
  maxRecallCount?: number;
  matchingDegree?: number;

  // QA 节点
  answerType?: 'TEXT' | 'SELECT';
  options?: QAOption[];

  // Variable 节点
  configType?: 'SET_VARIABLE';

  // VariableAggregation 节点
  aggregationStrategy?: 'FIRST' | 'LAST' | 'ALL';
  variableGroups?: any[];

  // 数据库节点
  tableId?: number;
  conditionType?: 'AND' | 'OR';
  conditionArgs?: any[];
}
```

---

## Extension

节点位置和大小：

```typescript
interface Extension {
  x: number; // X 坐标
  y: number; // Y 坐标
  width?: number; // 宽度 (循环节点需要)
  height?: number; // 高度 (循环节点需要)
}
```

---

## InputAndOutConfig

输入/输出参数：

```typescript
interface InputAndOutConfig {
  key: string; // 参数键
  name: string; // 参数名称
  displayName?: string; // 显示名称
  description?: string; // 描述
  dataType: DataTypeEnum; // 数据类型
  originDataType?: string; // 原始数据类型
  require?: boolean; // 是否必填
  enable?: boolean; // 是否启用
  systemVariable?: boolean; // 是否系统变量
  bindValueType?: 'Input' | 'Reference'; // 绑定类型
  bindValue?: string; // 绑定值
  subArgs?: InputAndOutConfig[]; // 子参数
  children?: InputAndOutConfig[];
}
```

---

## DataTypeEnum

数据类型枚举：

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

## EdgeV3

边结构：

```typescript
interface EdgeV3 {
  id: string; // 边 ID
  source: number; // 源节点 ID
  target: number; // 目标节点 ID
  sourcePort?: string; // 源端口
  targetPort?: string; // 目标端口
}
```

---

## ConditionBranchConfig

条件分支配置：

```typescript
interface ConditionBranchConfig {
  uuid: string; // 分支唯一 ID
  branchType: 'IF' | 'ELSE_IF' | 'ELSE';
  conditionType: 'AND' | 'OR'; // 条件组合方式
  conditionArgs: ConditionArg[]; // 条件列表
  nextNodeIds: number[]; // 下游节点
}

interface ConditionArg {
  firstArg: BindConfig; // 左操作数
  compareType: CompareTypeEnum; // 比较类型
  secondArg: BindConfig; // 右操作数
}
```

---

## 异常处理配置

```typescript
interface ExceptionHandleConfig {
  retryCount: number; // 重试次数
  timeout: number; // 超时时间 (秒)
  exceptionHandleType:
    | 'INTERRUPT'
    | 'SPECIFIC_CONTENT'
    | 'EXECUTE_EXCEPTION_FLOW';
  specificContent?: any; // 特定内容
  exceptionHandleNodeIds?: number[]; // 异常处理节点
}
```

---

## 参考源码位置

| 结构           | 源码文件                                                 |
| -------------- | -------------------------------------------------------- |
| WorkflowDataV3 | `src/pages/Antv-X6/v3/types/interfaces.ts`               |
| NodeTypeEnum   | `src/types/enums/common.ts`                              |
| NodeConfig     | `src/types/interfaces/node.ts`                           |
| 默认配置工厂   | `src/pages/Antv-X6/v3/utils/nodeDefaultConfigFactory.ts` |
