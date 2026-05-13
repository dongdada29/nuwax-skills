# 工作流 JSON 示例

> 基于 `IgetDetails` 结构的完整工作流配置示例
> 可直接用于 `POST /api/workflow/save`

## 示例 1：简单对话工作流（Start → LLM → End）

```json
{
  "workflowConfig": {
    "id": 0,
    "spaceId": 752,
    "name": "简单对话工作流",
    "description": "基础 AI 问答工作流",
    "icon": "",
    "publishStatus": "UNPUBLISHED",
    "extension": { "size": 3 },
    "editVersion": 0,
    "inputArgs": [
      {
        "key": "question",
        "name": "问题",
        "dataType": "String",
        "require": true,
        "enable": true,
        "bindValueType": "Input",
        "bindValue": ""
      }
    ],
    "outputArgs": [
      {
        "key": "answer",
        "name": "答案",
        "dataType": "String"
      }
    ],
    "startNode": {
      "id": 1001,
      "name": "开始",
      "description": "工作流开始节点",
      "workflowId": 0,
      "type": "Start",
      "shape": "general-Node",
      "icon": "",
      "nextNodeIds": [1003],
      "nodeConfig": {
        "inputArgs": [
          {
            "key": "question",
            "name": "问题",
            "dataType": "String",
            "require": true,
            "enable": true,
            "bindValueType": "Input",
            "bindValue": ""
          }
        ],
        "outputArgs": [
          {
            "key": "question",
            "name": "问题",
            "dataType": "String"
          }
        ],
        "extension": { "x": 100, "y": 200 }
      }
    },
    "endNode": {
      "id": 1002,
      "name": "结束",
      "description": "工作流结束节点",
      "workflowId": 0,
      "type": "End",
      "shape": "general-Node",
      "icon": "",
      "nextNodeIds": [],
      "nodeConfig": {
        "inputArgs": [
          {
            "key": "answer",
            "name": "答案",
            "dataType": "String",
            "bindValueType": "Reference",
            "bindValue": "1003.output.answer"
          }
        ],
        "outputArgs": [
          {
            "key": "answer",
            "name": "答案",
            "dataType": "String"
          }
        ],
        "extension": { "x": 500, "y": 200 }
      }
    },
    "nodes": [
      {
        "id": 1001,
        "name": "开始",
        "description": "工作流开始节点",
        "workflowId": 0,
        "type": "Start",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [1003],
        "nodeConfig": {
          "inputArgs": [
            {
              "key": "question",
              "name": "问题",
              "dataType": "String",
              "require": true,
              "enable": true,
              "bindValueType": "Input",
              "bindValue": ""
            }
          ],
          "outputArgs": [
            {
              "key": "question",
              "name": "问题",
              "dataType": "String"
            }
          ],
          "extension": { "x": 100, "y": 200 }
        }
      },
      {
        "id": 1003,
        "name": "AI 回答",
        "description": "LLM 节点",
        "workflowId": 0,
        "type": "LLM",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [1002],
        "nodeConfig": {
          "modelId": 1,
          "inputArgs": [
            {
              "key": "question",
              "name": "问题",
              "dataType": "String",
              "bindValueType": "Reference",
              "bindValue": "1001.output.question"
            }
          ],
          "outputArgs": [
            {
              "key": "answer",
              "name": "答案",
              "dataType": "String"
            }
          ],
          "extension": { "x": 300, "y": 200 }
        }
      },
      {
        "id": 1002,
        "name": "结束",
        "description": "工作流结束节点",
        "workflowId": 0,
        "type": "End",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [],
        "nodeConfig": {
          "inputArgs": [
            {
              "key": "answer",
              "name": "答案",
              "dataType": "String",
              "bindValueType": "Reference",
              "bindValue": "1003.output.answer"
            }
          ],
          "outputArgs": [
            {
              "key": "answer",
              "name": "答案",
              "dataType": "String"
            }
          ],
          "extension": { "x": 500, "y": 200 }
        }
      }
    ]
  }
}
```

---

## 示例 2：条件分支工作流（Start → Condition → [LLM/Code] → End）

```json
{
  "workflowConfig": {
    "id": 0,
    "spaceId": 752,
    "name": "条件分支工作流",
    "description": "根据输入类型选择不同处理方式",
    "icon": "",
    "publishStatus": "UNPUBLISHED",
    "extension": { "size": 5 },
    "editVersion": 0,
    "inputArgs": [
      {
        "key": "input",
        "name": "输入",
        "dataType": "String",
        "require": true,
        "enable": true,
        "bindValueType": "Input",
        "bindValue": ""
      }
    ],
    "outputArgs": [
      {
        "key": "result",
        "name": "结果",
        "dataType": "String"
      }
    ],
    "startNode": {
      "id": 1001,
      "name": "开始",
      "description": "",
      "workflowId": 0,
      "type": "Start",
      "shape": "general-Node",
      "icon": "",
      "nextNodeIds": [1003],
      "nodeConfig": {
        "inputArgs": [
          {
            "key": "input",
            "name": "输入",
            "dataType": "String",
            "require": true,
            "enable": true,
            "bindValueType": "Input",
            "bindValue": ""
          }
        ],
        "outputArgs": [
          {
            "key": "input",
            "name": "输入",
            "dataType": "String"
          }
        ],
        "extension": { "x": 100, "y": 200 }
      }
    },
    "endNode": {
      "id": 1002,
      "name": "结束",
      "description": "",
      "workflowId": 0,
      "type": "End",
      "shape": "general-Node",
      "icon": "",
      "nextNodeIds": [],
      "nodeConfig": {
        "inputArgs": [
          {
            "key": "result",
            "name": "结果",
            "dataType": "String",
            "bindValueType": "Reference",
            "bindValue": "1003.output.result"
          }
        ],
        "outputArgs": [
          {
            "key": "result",
            "name": "结果",
            "dataType": "String"
          }
        ],
        "extension": { "x": 700, "y": 200 }
      }
    },
    "nodes": [
      {
        "id": 1001,
        "name": "开始",
        "description": "",
        "workflowId": 0,
        "type": "Start",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [1003],
        "nodeConfig": {
          "inputArgs": [
            {
              "key": "input",
              "name": "输入",
              "dataType": "String",
              "require": true,
              "enable": true,
              "bindValueType": "Input",
              "bindValue": ""
            }
          ],
          "outputArgs": [
            {
              "key": "input",
              "name": "输入",
              "dataType": "String"
            }
          ],
          "extension": { "x": 100, "y": 200 }
        }
      },
      {
        "id": 1003,
        "name": "条件判断",
        "description": "判断输入类型",
        "workflowId": 0,
        "type": "Condition",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [1004, 1005],
        "nodeConfig": {
          "conditionBranchConfigs": [
            {
              "uuid": "branch-if-001",
              "branchType": "IF",
              "conditionType": "AND",
              "conditionArgs": [
                {
                  "firstArg": {
                    "bindValueType": "Reference",
                    "bindValue": "1001.output.input"
                  },
                  "compareType": "EQUAL",
                  "secondArg": {
                    "bindValueType": "Input",
                    "bindValue": "ai"
                  }
                }
              ],
              "nextNodeIds": [1004]
            },
            {
              "uuid": "branch-else-001",
              "branchType": "ELSE",
              "conditionType": "AND",
              "conditionArgs": [],
              "nextNodeIds": [1005]
            }
          ],
          "extension": { "x": 300, "y": 200 }
        }
      },
      {
        "id": 1004,
        "name": "AI 处理",
        "description": "使用 LLM 处理",
        "workflowId": 0,
        "type": "LLM",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [1002],
        "nodeConfig": {
          "modelId": 1,
          "inputArgs": [
            {
              "key": "input",
              "name": "输入",
              "dataType": "String",
              "bindValueType": "Reference",
              "bindValue": "1001.output.input"
            }
          ],
          "outputArgs": [
            {
              "key": "result",
              "name": "结果",
              "dataType": "String"
            }
          ],
          "extension": { "x": 500, "y": 100 }
        }
      },
      {
        "id": 1005,
        "name": "代码处理",
        "description": "使用代码处理",
        "workflowId": 0,
        "type": "Code",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [1002],
        "nodeConfig": {
          "inputArgs": [
            {
              "key": "input",
              "name": "输入",
              "dataType": "String",
              "bindValueType": "Reference",
              "bindValue": "1001.output.input"
            }
          ],
          "outputArgs": [
            {
              "key": "result",
              "name": "结果",
              "dataType": "String"
            }
          ],
          "extension": { "x": 500, "y": 300 }
        }
      },
      {
        "id": 1002,
        "name": "结束",
        "description": "",
        "workflowId": 0,
        "type": "End",
        "shape": "general-Node",
        "icon": "",
        "nextNodeIds": [],
        "nodeConfig": {
          "inputArgs": [
            {
              "key": "result",
              "name": "结果",
              "dataType": "String",
              "bindValueType": "Reference",
              "bindValue": "1003.output.result"
            }
          ],
          "outputArgs": [
            {
              "key": "result",
              "name": "结果",
              "dataType": "String"
            }
          ],
          "extension": { "x": 700, "y": 200 }
        }
      }
    ]
  }
}
```

---

## 关键规则

### 1. ID 分配
- Start 节点：固定 `1001`
- End 节点：固定 `1002`
- 其他节点：从 `1003` 开始递增

### 2. nextNodeIds 与分支配置
- 普通节点：通过 `nextNodeIds` 定义下游
- Condition 节点：通过 `conditionBranchConfigs[].nextNodeIds` 定义每个分支的下游
- IntentRecognition 节点：通过 `intentConfigs[].nextNodeIds` 定义

### 3. 参数引用格式
- 格式：`{nodeId}.output.{key}`
- 示例：`1003.output.answer` 表示引用节点 1003 的输出参数 `answer`

### 4. extension 坐标
- x: 水平位置（建议间隔 200）
- y: 垂直位置（建议间隔 100）
- width/height: 仅循环节点需要
