# Nuwax Workflow Generator Skill

This directory contains the `nuwax-workflow-generator` skill.

## Overview

The skill enables an Agent to:

1.  Understand user requirements for a workflow.
2.  Generate a valid V3 workflow JSON configuration.
3.  Use the `workflow-generator` tool to implement the design.

## Quick Start

**For AI Agents**: Read [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) first!

This guide provides:
- Standard workflow procedures
- Code examples
- Common node creation methods
- Error handling suggestions

## Documentation

**Essential Reading:**
- [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) - **Start here!**
- [SKILL.md](SKILL.md) - Complete skill documentation

**References:**
- [Node Catalog](references/node-catalog.md) - 26+ node types
- [Workflow Patterns](references/workflow-patterns.md) - Common patterns
- [API Integration](references/api-integration.md) - API details
- [Data Structures](references/data-structures.md) - Type definitions

**Examples:**
- [examples/](examples/) - Complete workflow examples
- [templates/](templates/) - HTML execution templates

## Troubleshooting

### Common Issues

**Issue**: JSON parsing error when generating HTML
- **Solution**: Use `Write` tool with proper content structure
  ```typescript
  await Write({
    content: htmlString,  // Complete HTML as string
    filePath: 'filename.html'
  });
  ```

**Issue**: "Invalid input for tool" error
- **Solution**: Check that all required parameters are provided
- **Solution**: Verify parameter types match the tool signature

**Issue**: Workflow creation fails
- **Solution**: Ensure user provides valid workspace ID
- **Solution**: Check that user is logged in when opening HTML

**Issue**: Nodes not connecting properly
- **Solution**: Use `WorkflowBuilder.connect()` after creating all nodes
- **Solution**: Verify node IDs are correct

## Architecture

```
nuwax-workflow-generator/
├── IMPLEMENTATION_GUIDE.md    # AI agent usage guide
├── SKILL.md                   # Complete skill documentation
├── README.md                  # This file
├── utils/                     # Utility functions
│   ├── browserExecutor.ts     # Generate HTML/JS scripts
│   ├── nodeConfigFactory.ts   # Create node configurations
│   └── workflowBuilder.ts     # Build complete workflows
├── references/                # Documentation
│   ├── node-catalog.md
│   ├── workflow-patterns.md
│   ├── api-integration.md
│   └── data-structures.md
├── examples/                  # Example workflows
│   ├── customer-service.json
│   ├── data-processing.json
│   └── ...
└── templates/                 # HTML templates
    └── simple-workflow-creator.html
```

## Best Practices

1. **Always read IMPLEMENTATION_GUIDE.md first** - It contains step-by-step instructions
2. **Use WorkflowBuilder class** - Don't manually construct JSON
3. **Generate HTML for API calls** - Agent environment lacks authentication
4. **Validate user input** - Ensure workspace ID is provided
5. **Provide clear instructions** - Tell users how to use generated HTML

## Support

For issues or questions:
1. Check [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
2. Review [examples/](examples/) for reference
3. Examine error messages carefully
