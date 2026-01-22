/**
 * 工作流构建器 - Workflow Builder
 *
 * 提供高级工作流构建功能
 * 根据需求自动组装完整的工作流配置
 */

import {
  ChildNode,
  createNode,
  createNodeConfig,
  generateNodeId,
  NodeType,
  NodeConfig,
} from './nodeConfigFactory';

export interface WorkflowMeta {
  workflowId: number;
  spaceId: number;
  name: string;
  description: string;
}

export interface WorkflowConfig {
  meta: WorkflowMeta;
  nodes: ChildNode[];
  startNode: ChildNode;
  endNode: ChildNode;
  connections: Record<number, number[]>;
}

export interface NodePosition {
  x: number;
  y: number;
}

const DEFAULT_START_X = 100;
const DEFAULT_START_Y = 100;
const NODE_SPACING_X = 200;
const NODE_SPACING_Y = 100;

export class WorkflowBuilder {
  private workflowId: number;
  private spaceId: number;
  private name: string;
  private description: string;
  private nodes: ChildNode[] = [];
  private startNode: ChildNode | null = null;
  private endNode: ChildNode | null = null;
  private nextX: number = DEFAULT_START_X;
  private nextY: number = DEFAULT_START_Y;

  constructor(workflowId: number, spaceId: number, name: string, description: string = '') {
    this.workflowId = workflowId;
    this.spaceId = spaceId;
    this.name = name;
    this.description = description;
  }

  static createNew(spaceId: number, name: string, description: string = ''): WorkflowBuilder {
    const workflowId = generateNodeId();
    return new WorkflowBuilder(workflowId, spaceId, name, description);
  }

  getMeta(): WorkflowMeta {
    return {
      workflowId: this.workflowId,
      spaceId: this.spaceId,
      name: this.name,
      description: this.description,
    };
  }

  addStartNode(inputArgs: { key: string; name: string; dataType: string }[] = []): ChildNode {
    const startConfig = createNodeConfig('Start', { x: DEFAULT_START_X, y: DEFAULT_START_Y }, {
      inputArgs: inputArgs.map((arg) => ({
        key: arg.key,
        name: arg.name,
        dataType: arg.dataType,
        require: true,
      })),
    });

    this.startNode = {
      id: 1001,
      name: '开始',
      type: 'Start',
      workflowId: this.workflowId,
      nextNodeIds: [],
      nodeConfig: startConfig,
    };

    this.nodes.push(this.startNode);
    this.nextX = DEFAULT_START_X + NODE_SPACING_X;

    return this.startNode;
  }

  addEndNode(outputArgs: { key: string; name: string; dataType: string }[] = []): ChildNode {
    const endConfig = createNodeConfig('End', { x: this.nextX, y: DEFAULT_START_Y }, {
      outputArgs: outputArgs.map((arg) => ({
        key: arg.key,
        name: arg.name,
        dataType: arg.dataType,
      })),
    });

    this.endNode = {
      id: 1002,
      name: '结束',
      type: 'End',
      workflowId: this.workflowId,
      nextNodeIds: [],
      nodeConfig: endConfig,
    };

    return this.endNode;
  }

  addNode(
    type: NodeType,
    name?: string,
    options?: Record<string, any>,
  ): ChildNode {
    const node = createNode(this.workflowId, type, name, {
      x: this.nextX,
      y: DEFAULT_START_Y,
    }, options);

    this.nodes.push(node);
    this.nextX += NODE_SPACING_X;

    return node;
  }

  addNodeAt(
    type: NodeType,
    x: number,
    y: number,
    name?: string,
    options?: Record<string, any>,
  ): ChildNode {
    const node = createNode(this.workflowId, type, name, { x, y }, options);
    this.nodes.push(node);
    return node;
  }

  addLLMNode(
    name?: string,
    modelId?: number,
    prompt?: string,
  ): ChildNode {
    return this.addNode('LLM', name, {
      modelId,
      inputArgs: [
        { key: 'text', name: '输入文本', dataType: 'String', require: true },
      ],
    });
  }

  addKnowledgeNode(
    name?: string,
    knowledgeBaseId?: number,
  ): ChildNode {
    return this.addNode('Knowledge', name, {
      knowledgeBaseConfigs: knowledgeBaseId ? [{ knowledgeBaseId }] : [],
      maxRecallCount: 5,
      matchingDegree: 0.5,
    });
  }

  addConditionNode(
    name?: string,
    branches: Array<{ condition?: string; targetId?: number }> = [],
  ): ChildNode {
    const node = this.addNode('Condition', name);

    if (branches.length > 0) {
      const conditionBranchConfigs = branches.map((branch, index) => ({
        uuid: `branch-${index}`,
        branchType: (index === 0 ? 'IF' : 'ELSE') as 'IF' | 'ELSE',
        conditionType: 'AND' as const,
        conditionArgs: branch.condition
          ? [
              {
                firstArg: { bindValue: '' },
                compareType: 'EQUAL' as const,
                secondArg: { bindValue: branch.condition },
              },
            ]
          : [],
        nextNodeIds: branch.targetId ? [branch.targetId] : [],
      }));

      node.nodeConfig.conditionBranchConfigs = conditionBranchConfigs;
    }

    return node;
  }

  addCodeNode(
    name?: string,
    inputArgs?: { key: string; name: string; dataType: string }[],
    outputArgs?: { key: string; name: string; dataType: string }[],
  ): ChildNode {
    return this.addNode('Code', name, {
      inputArgs: inputArgs || [],
      outputArgs: outputArgs || [],
    });
  }

  addHTTPRequestNode(
    name?: string,
    url?: string,
    method: string = 'GET',
  ): ChildNode {
    return this.addNode('HTTPRequest', name, {
      url,
      method,
    });
  }

  addVariableNode(
    name?: string,
    configType: 'SET_VARIABLE' | 'GET_VARIABLE' = 'SET_VARIABLE',
  ): ChildNode {
    return this.addNode('Variable', name, { configType });
  }

  addLoopNode(
    name?: string,
    loopType: 'ARRAY_LOOP' | 'SPECIFY_TIMES_LOOP' = 'SPECIFY_TIMES_LOOP',
  ): ChildNode {
    const loopNode = this.addNode('Loop', name, { loopType });
    const innerNodes = createNodeConfig('Loop', undefined, {});

    loopNode.innerNodes = [];
    loopNode.innerStartNodeId = generateNodeId();
    loopNode.innerEndNodeId = loopNode.innerStartNodeId + 1;

    return loopNode;
  }

  connect(fromId: number, toId: number): void {
    const fromNode = this.getNodeById(fromId);
    if (fromNode) {
      if (!fromNode.nextNodeIds.includes(toId)) {
        fromNode.nextNodeIds.push(toId);
      }
    }
  }

  disconnect(fromId: number, toId: number): void {
    const fromNode = this.getNodeById(fromId);
    if (fromNode) {
      fromNode.nextNodeIds = fromNode.nextNodeIds.filter((id) => id !== toId);
    }
  }

  getNodeById(nodeId: number): ChildNode | undefined {
    if (this.startNode?.id === nodeId) return this.startNode;
    if (this.endNode?.id === nodeId) return this.endNode;
    return this.nodes.find((n) => n.id === nodeId);
  }

  getAllNodes(): ChildNode[] {
    const allNodes: ChildNode[] = [];
    if (this.startNode) allNodes.push(this.startNode);
    allNodes.push(...this.nodes);
    if (this.endNode) allNodes.push(this.endNode);
    return allNodes;
  }

  getConnections(): Record<number, number[]> {
    const connections: Record<number, number[]> = {};

    this.getAllNodes().forEach((node) => {
      if (node.nextNodeIds.length > 0) {
        connections[node.id] = [...node.nextNodeIds];
      }
    });

    return connections;
  }

  build(): WorkflowConfig {
    if (!this.startNode) {
      this.addStartNode();
    }
    if (!this.endNode) {
      this.addEndNode();
    }

    return {
      meta: this.getMeta(),
      nodes: this.nodes,
      startNode: this.startNode!,
      endNode: this.endNode!,
      connections: this.getConnections(),
    };
  }

  toSavePayload(): Record<string, any> {
    const config = this.build();

    return {
      id: config.meta.workflowId,
      name: config.meta.name,
      description: config.meta.description,
      spaceId: config.meta.spaceId,
      nodes: this.nodes,
      startNode: config.startNode,
      endNode: config.endNode,
      inputArgs: config.startNode.nodeConfig.inputArgs || [],
      outputArgs: config.endNode.nodeConfig.outputArgs || [],
    };
  }
}

export function createSimpleChatWorkflow(
  workflowId: number,
  spaceId: number,
  modelId?: number,
): WorkflowConfig {
  const builder = new WorkflowBuilder(workflowId, spaceId, '简单对话', '基础 AI 问答工作流');

  builder.addStartNode([{ key: 'question', name: '问题', dataType: 'String' }]);
  const llm = builder.addLLMNode('AI 回答', modelId);
  builder.addEndNode([{ key: 'answer', name: '答案', dataType: 'String' }]);

  builder.connect(1001, llm.id);
  builder.connect(llm.id, 1002);

  return builder.build();
}

export function createRAGWorkflow(
  workflowId: number,
  spaceId: number,
  knowledgeBaseId: number,
  modelId?: number,
): WorkflowConfig {
  const builder = new WorkflowBuilder(workflowId, spaceId, '知识库问答', '基于知识库的智能问答');

  builder.addStartNode([{ key: 'query', name: '查询', dataType: 'String' }]);
  const knowledge = builder.addKnowledgeNode('知识检索', knowledgeBaseId);
  const llm = builder.addLLMNode('AI 回答', modelId);
  builder.addEndNode([{ key: 'answer', name: '答案', dataType: 'String' }]);

  builder.connect(1001, knowledge.id);
  builder.connect(knowledge.id, llm.id);
  builder.connect(llm.id, 1002);

  return builder.build();
}

export function createConditionWorkflow(
  workflowId: number,
  spaceId: number,
  ifTargetId: number,
  elseTargetId: number,
): WorkflowConfig {
  const builder = new WorkflowBuilder(workflowId, spaceId, '条件分支', '根据条件执行不同流程');

  builder.addStartNode([{ key: 'input', name: '输入', dataType: 'String' }]);
  const condition = builder.addConditionNode('条件判断', [
    { targetId: ifTargetId },
    { targetId: elseTargetId },
  ]);
  const ifNode = builder.addNode('LLM', '满足条件处理');
  const elseNode = builder.addNode('LLM', '不满足条件处理');
  builder.addEndNode();

  builder.connect(1001, condition.id);
  builder.connect(condition.id, ifNode.id);
  builder.connect(condition.id, elseNode.id);
  builder.connect(ifNode.id, 1002);
  builder.connect(elseNode.id, 1002);

  return builder.build();
}

export function createAPIWorkflow(
  workflowId: number,
  spaceId: number,
  apiUrl: string,
  modelId?: number,
): WorkflowConfig {
  const builder = new WorkflowBuilder(workflowId, spaceId, 'API处理', '调用外部API并用AI处理');

  builder.addStartNode();
  const httpRequest = builder.addHTTPRequestNode('获取数据', apiUrl);
  const llm = builder.addLLMNode('AI分析', modelId);
  builder.addEndNode();

  builder.connect(1001, httpRequest.id);
  builder.connect(httpRequest.id, llm.id);
  builder.connect(llm.id, 1002);

  return builder.build();
}
