# Nuwax Workflow Generator Skill

> Nuwax V3 工作流生成技能 — 根据需求生成 JSON，通过 API 导入平台

## 概述

本技能帮助 AI Agent：
1. 理解用户的工流需求
2. 生成符合 `IgetDetails` 结构的 JSON
3. 通过 `POST /api/workflow/save` 导入平台
4. 返回 workflowId 和预览链接

## 快速开始

**For AI Agents**: 阅读 [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)！

核心流程：
```
收集信息 → 设计工作流 → 生成 JSON → 调用 API → 返回结果
```

## 文档

**核心文档**：
- [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) — **从这里开始**
- [SKILL.md](SKILL.md) — 完整技能文档

**参考文档**：
- [references/data-structures.md](references/data-structures.md) — 数据结构定义
- [references/workflow-json-examples.md](references/workflow-json-examples.md) — JSON 示例
- [references/node-catalog.md](references/node-catalog.md) — 节点类型
- [references/workflow-patterns.md](references/workflow-patterns.md) — 工作流模式
- [references/api-integration.md](references/api-integration.md) — API 调用

## 架构

```
nuwax-workflow-generator/
├── SKILL.md                        # 技能主文件
├── README.md                       # 本文件
├── IMPLEMENTATION_GUIDE.md         # 实现指南
├── QUICK_REFERENCE.md              # 快速参考
├── references/
│   ├── data-structures.md          # 数据结构定义
│   ├── workflow-json-examples.md   # JSON 示例
│   ├── node-catalog.md             # 节点类型
│   ├── workflow-patterns.md        # 工作流模式
│   └── api-integration.md          # API 调用
├── examples/
│   ├── customer-service.json
│   ├── data-processing.json
│   └── ...
└── templates/
    └── simple-workflow-creator.html  # 旧版（仅供参考）
```

## 核心 API

```
POST /api/workflow/save
Body: { workflowConfig: IgetDetails }
Response: { code: '0000', data: workflowId }
```

## 最佳实践

1. **先读 IMPLEMENTATION_GUIDE.md** — 包含完整流程
2. **参考 JSON 示例** — 使用 `workflow-json-examples.md` 作为模板
3. **严格遵循数据结构** — 使用 `data-structures.md` 确保格式正确
4. **ID 分配** — Start=1001, End=1002, 其他从 1003 开始
5. **参数引用** — 使用 `{nodeId}.output.{key}` 格式

## 故障排查

**JSON 格式错误**
- 检查是否严格遵循 `IgetDetails` 结构
- 参考 `data-structures.md`

**节点不连接**
- 检查 `nextNodeIds` 是否正确
- Condition 节点使用 `conditionBranchConfigs[].nextNodeIds`

**API 返回错误**
- 检查 `code` 是否为 `'0000'`
- 检查 spaceId 是否有效

## 版本历史

- **v3.0** — 移除 HTML 执行方案，改为直接调用 API
- **v2.0** — 添加实现指南和快速参考
- **v1.0** — 初始版本
