/**
 * 节点配置工厂 - Node Config Factory
 *
 * 根据节点类型生成完整的节点配置
 * 参考: /Users/apple/workspace/nuwax_diff2/src/pages/Antv-X6/v3/utils/nodeDefaultConfigFactory.ts
 */

export type NodeType =
  | 'Start'
  | 'End'
  | 'Output'
  | 'LLM'
  | 'Code'
  | 'Condition'
  | 'IntentRecognition'
  | 'Loop'
  | 'LoopStart'
  | 'LoopEnd'
  | 'LoopBreak'
  | 'LoopContinue'
  | 'QA'
  | 'Variable'
  | 'VariableAggregation'
  | 'DocumentExtraction'
  | 'Knowledge'
  | 'HTTPRequest'
  | 'Plugin'
  | 'Workflow'
  | 'LongTermMemory'
  | 'MCP'
  | 'TableDataAdd'
  | 'TableDataDelete'
  | 'TableDataUpdate'
  | 'TableDataQuery'
  | 'TableSQL'
  | 'TextProcessing';

export interface Extension {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export interface InputArg {
  key: string;
  name: string;
  dataType: string;
  require?: boolean;
  systemVariable?: boolean;
  bindValue?: string;
  description?: string;
}

export interface OutputArg {
  key: string;
  name: string;
  dataType: string;
  systemVariable?: boolean;
  description?: string;
}

export interface ExceptionHandleConfig {
  retryCount: number;
  timeout: number;
  exceptionHandleType: 'INTERRUPT' | 'SPECIFIC_CONTENT' | 'EXECUTE_EXCEPTION_FLOW';
  specificContent?: Record<string, any>;
  exceptionHandleNodeIds?: number[];
}

export interface NodeConfig {
  extension?: Extension;
  inputArgs?: InputArg[];
  outputArgs?: OutputArg[];
  exceptionHandleConfig?: ExceptionHandleConfig;
  returnType?: 'VARIABLE' | 'DIRECT';

  modelId?: number;
  skillComponentConfigs?: any[];

  conditionBranchConfigs?: ConditionBranchConfig[];

  intentConfigs?: IntentConfig[];

  loopType?: 'ARRAY_LOOP' | 'SPECIFY_TIMES_LOOP';
  variableArgs?: any[];

  knowledgeBaseConfigs?: any[];
  searchStrategy?: 'MIXED' | 'VECTOR' | 'KEYWORD';
  maxRecallCount?: number;
  matchingDegree?: number;

  answerType?: 'TEXT' | 'SELECT';
  options?: QAOption[];

  configType?: 'SET_VARIABLE';

  aggregationStrategy?: 'FIRST' | 'LAST' | 'ALL';
  variableGroups?: any[];

  tableId?: number;
  conditionType?: 'AND' | 'OR';
  conditionArgs?: any[];

  url?: string;
  method?: string;
  headers?: Record<string, string>;
}

export interface ConditionBranchConfig {
  uuid: string;
  branchType: 'IF' | 'ELSE_IF' | 'ELSE';
  conditionType: 'AND' | 'OR';
  conditionArgs: ConditionArg[];
  nextNodeIds: number[];
}

export interface ConditionArg {
  firstArg: { bindValue?: string; bindValueType?: string };
  compareType: string;
  secondArg: { bindValue?: string; bindValueType?: string };
}

export interface IntentConfig {
  uuid: string;
  intent: string;
  description?: string;
  nextNodeIds: number[];
}

export interface QAOption {
  uuid: string;
  index: number;
  content: string;
  nextNodeIds: number[];
}

export interface ChildNode {
  id: number;
  name: string;
  description?: string;
  type: string;
  workflowId: number;
  nextNodeIds: number[];
  nodeConfig: NodeConfig;
  loopNodeId?: number;
  innerNodes?: ChildNode[];
  innerStartNodeId?: number;
  innerEndNodeId?: number;
}

let nodeIdCounter = 2000;

export function generateNodeId(): number {
  return nodeIdCounter++;
}

export function resetNodeIdCounter(startId: number = 2000): void {
  nodeIdCounter = startId;
}

export const NODE_DEFAULT_NAMES: Record<NodeType, string> = {
  Start: '开始',
  End: '结束',
  Output: '输出',
  LLM: '大模型',
  Code: '代码',
  Condition: '条件分支',
  IntentRecognition: '意图识别',
  Loop: '循环',
  LoopStart: '单次开始',
  LoopEnd: '单次结束',
  LoopBreak: '终止循环',
  LoopContinue: '继续循环',
  QA: '问答',
  Variable: '变量',
  VariableAggregation: '变量聚合',
  DocumentExtraction: '文档提取',
  Knowledge: '知识库',
  HTTPRequest: '网络请求',
  Plugin: '插件',
  Workflow: '工作流',
  LongTermMemory: '长期记忆',
  MCP: 'MCP',
  TableDataAdd: '数据新增',
  TableDataDelete: '数据删除',
  TableDataUpdate: '数据更新',
  TableDataQuery: '数据查询',
  TableSQL: 'SQL执行',
  TextProcessing: '文本处理',
};

function generateUuid(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function createDefaultExceptionHandleConfig(): ExceptionHandleConfig {
  return {
    retryCount: 0,
    timeout: 180,
    exceptionHandleType: 'INTERRUPT',
    specificContent: {},
    exceptionHandleNodeIds: [],
  };
}

function createDefaultInputArg(options: Partial<InputArg>): InputArg {
  return {
    key: options.key || '',
    name: options.name || '',
    dataType: options.dataType || 'String',
    require: options.require ?? false,
    systemVariable: options.systemVariable ?? false,
    bindValue: options.bindValue,
    description: options.description,
  };
}

function createDefaultOutputArg(options: Partial<OutputArg>): OutputArg {
  return {
    key: options.key || '',
    name: options.name || '',
    dataType: options.dataType || 'String',
    systemVariable: options.systemVariable ?? false,
    description: options.description,
  };
}

function createDefaultConditionBranches(): ConditionBranchConfig[] {
  return [
    {
      uuid: `branch-${generateUuid()}`,
      branchType: 'IF',
      conditionType: 'AND',
      conditionArgs: [],
      nextNodeIds: [],
    },
    {
      uuid: `branch-else-${generateUuid()}`,
      branchType: 'ELSE',
      conditionType: 'AND',
      conditionArgs: [],
      nextNodeIds: [],
    },
  ];
}

function createDefaultIntentConfigs(): IntentConfig[] {
  return [
    {
      uuid: `intent-${generateUuid()}`,
      intent: '意图1',
      description: '',
      nextNodeIds: [],
    },
  ];
}

function createDefaultQAOptions(): QAOption[] {
  return [
    {
      uuid: `option-${generateUuid()}`,
      index: 0,
      content: '选项1',
      nextNodeIds: [],
    },
  ];
}

export function createNodeConfig(
  type: NodeType,
  extension?: Extension,
  options?: Record<string, any>,
): NodeConfig {
  const ext = extension || { x: 0, y: 0 };
  const baseConfig: NodeConfig = {
    extension: ext,
    exceptionHandleConfig: createDefaultExceptionHandleConfig(),
  };

  switch (type) {
    case 'Start':
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
      };

    case 'End':
    case 'Output':
      return {
        ...baseConfig,
        outputArgs: options?.outputArgs || [],
        returnType: 'VARIABLE' as const,
      };

    case 'LLM':
      return {
        ...baseConfig,
        modelId: options?.modelId,
        skillComponentConfigs: options?.skillComponentConfigs || [],
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'text',
            name: 'text',
            dataType: 'String',
            description: '模型输出文本',
            systemVariable: true,
          }),
        ],
      };

    case 'Code':
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
      };

    case 'Condition':
      return {
        ...baseConfig,
        conditionBranchConfigs: options?.conditionBranchConfigs || createDefaultConditionBranches(),
      };

    case 'IntentRecognition':
      return {
        ...baseConfig,
        intentConfigs: options?.intentConfigs || createDefaultIntentConfigs(),
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'matchedIntent',
            name: 'matchedIntent',
            dataType: 'String',
            description: '匹配的意图',
            systemVariable: true,
          }),
        ],
      };

    case 'Loop':
      return {
        ...baseConfig,
        loopType: options?.loopType || 'SPECIFY_TIMES_LOOP',
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
        variableArgs: options?.variableArgs || [],
        extension: {
          x: ext.x,
          y: ext.y,
          width: 600,
          height: 300,
        },
      };

    case 'LoopStart':
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'INDEX',
            name: 'INDEX',
            dataType: 'Integer',
            description: '循环索引',
            systemVariable: true,
          }),
        ],
      };

    case 'LoopEnd':
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
      };

    case 'LoopBreak':
    case 'LoopContinue':
      return {
        ...baseConfig,
      };

    case 'QA':
      return {
        ...baseConfig,
        answerType: options?.answerType || 'SELECT',
        options: options?.options || createDefaultQAOptions(),
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'answer',
            name: 'answer',
            dataType: 'String',
            description: '用户回答',
            systemVariable: true,
          }),
        ],
      };

    case 'Variable':
      return {
        ...baseConfig,
        configType: options?.configType || 'SET_VARIABLE',
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'isSuccess',
            name: 'isSuccess',
            dataType: 'Boolean',
            description: '操作是否成功',
            systemVariable: true,
          }),
        ],
      };

    case 'VariableAggregation':
      return {
        ...baseConfig,
        aggregationStrategy: options?.aggregationStrategy || 'FIRST',
        variableGroups: options?.variableGroups || [],
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
      };

    case 'DocumentExtraction':
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'content',
            name: 'content',
            dataType: 'String',
            description: '提取的文档内容',
            systemVariable: true,
          }),
        ],
      };

    case 'Knowledge':
      return {
        ...baseConfig,
        knowledgeBaseConfigs: options?.knowledgeBaseConfigs || [],
        searchStrategy: options?.searchStrategy || 'MIXED',
        maxRecallCount: options?.maxRecallCount || 5,
        matchingDegree: options?.matchingDegree || 0.5,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'result',
            name: 'result',
            dataType: 'Array_String',
            description: '召回的知识内容',
            systemVariable: true,
          }),
        ],
      };

    case 'HTTPRequest':
      return {
        ...baseConfig,
        url: options?.url || '',
        method: options?.method || 'GET',
        headers: options?.headers || {},
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [
          createDefaultOutputArg({
            key: 'response',
            name: 'response',
            dataType: 'Object',
            description: 'HTTP响应',
            systemVariable: true,
          }),
        ],
      };

    case 'Plugin':
    case 'Workflow':
    case 'LongTermMemory':
    case 'MCP':
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
      };

    case 'TableDataAdd':
    case 'TableDataDelete':
    case 'TableDataUpdate':
    case 'TableDataQuery':
    case 'TableSQL':
      return {
        ...baseConfig,
        tableId: options?.tableId,
        conditionType: options?.conditionType || 'AND',
        conditionArgs: options?.conditionArgs || [],
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
      };

    case 'TextProcessing':
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
      };

    default:
      return {
        ...baseConfig,
        inputArgs: options?.inputArgs || [],
        outputArgs: options?.outputArgs || [],
      };
  }
}

export function createNode(
  workflowId: number,
  type: NodeType,
  name?: string,
  extension?: Extension,
  options?: Record<string, any>,
): ChildNode {
  const nodeName = name || NODE_DEFAULT_NAMES[type] || type;
  const nodeConfig = createNodeConfig(type, extension, options);

  return {
    id: generateNodeId(),
    name: nodeName,
    type: type,
    workflowId: workflowId,
    nextNodeIds: [],
    nodeConfig: nodeConfig,
  };
}

export function createLoopInnerNodes(
  loopNodeId: number,
  workflowId: number,
  loopExtension: Extension,
): { innerNodes: ChildNode[]; innerStartNodeId: number; innerEndNodeId: number } {
  const loopStartId = generateNodeId();
  const loopEndId = loopStartId + 1;

  const loopX = loopExtension.x || 0;
  const loopY = loopExtension.y || 0;

  const loopStartNode: ChildNode = {
    id: loopStartId,
    name: NODE_DEFAULT_NAMES.LoopStart,
    type: 'LoopStart',
    workflowId: workflowId,
    loopNodeId: loopNodeId,
    nextNodeIds: [loopEndId],
    nodeConfig: createNodeConfig('LoopStart', {
      x: loopX + 50,
      y: loopY + 50,
    }),
  };

  const loopEndNode: ChildNode = {
    id: loopEndId,
    name: NODE_DEFAULT_NAMES.LoopEnd,
    type: 'LoopEnd',
    workflowId: workflowId,
    loopNodeId: loopNodeId,
    nextNodeIds: [],
    nodeConfig: createNodeConfig('LoopEnd', {
      x: loopX + 300,
      y: loopY + 50,
    }),
  };

  return {
    innerNodes: [loopStartNode, loopEndNode],
    innerStartNodeId: loopStartId,
    innerEndNodeId: loopEndId,
  };
}

export function updateNodeNextIds(node: ChildNode, nextNodeIds: number[]): ChildNode {
  return {
    ...node,
    nextNodeIds: [...nextNodeIds],
  };
}

export function addNodeNextId(node: ChildNode, nextNodeId: number): ChildNode {
  if (!node.nextNodeIds.includes(nextNodeId)) {
    return {
      ...node,
      nextNodeIds: [...node.nextNodeIds, nextNodeId],
    };
  }
  return node;
}

export function removeNodeNextId(node: ChildNode, nextNodeId: number): ChildNode {
  return {
    ...node,
    nextNodeIds: node.nextNodeIds.filter((id) => id !== nextNodeId),
  };
}

export function getNodeById(nodes: ChildNode[], nodeId: number): ChildNode | undefined {
  return nodes.find((n) => n.id === nodeId);
}

export function updateNodeInList(nodes: ChildNode[], node: ChildNode): ChildNode[] {
  return nodes.map((n) => (n.id === node.id ? node : n));
}

export function removeNodeFromList(nodes: ChildNode[], nodeId: number): ChildNode[] {
  return nodes.filter((n) => n.id !== nodeId);
}

export function addNodeToList(nodes: ChildNode[], node: ChildNode): ChildNode[] {
  return [...nodes, node];
}
