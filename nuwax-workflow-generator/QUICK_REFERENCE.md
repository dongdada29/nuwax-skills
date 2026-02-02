# Workflow Generator - Quick Reference

## 🔧 Key Fixes Applied

### Issue 1: JSON Parsing Errors
**Problem**: `Write` tool receiving invalid parameters when generating HTML
**Fix**: Updated IMPLEMENTATION_GUIDE.md with correct usage:
```typescript
await Write({
  content: htmlString,  // Must be complete HTML string
  filePath: 'filename.html'
});
```

### Issue 2: Missing Implementation Guide
**Problem**: SKILL.md described tools but didn't show how to use them
**Fix**: Created IMPLEMENTATION_GUIDE.md with:
- Step-by-step workflows
- Code examples
- Common patterns
- Error handling

### Issue 3: Outdated Usage Instructions
**Problem**: SKILL.md suggested direct API calls (won't work due to auth)
**Fix**: Updated to browser execution tool approach:
1. Generate HTML with API requests
2. User opens in logged-in browser
3. HTML executes with cookies
4. User returns results

## 📋 Standard Workflow (5 Steps)

```
1. Ask User → spaceId, name, description
2. Build Config → Use WorkflowBuilder class
3. Generate HTML → Use generateHtmlPage()
4. Save File → Write tool with HTML content
5. Process Results → Parse returned workflowId
```

## 🎯 Quick Examples

### Create Simple Chat Workflow
```typescript
const builder = new WorkflowBuilder(0, spaceId, name, description);
builder.addStartNode([{ key: 'question', name: '问题', dataType: 'String' }]);
const llm = builder.addLLMNode('AI回答', 1);
builder.addEndNode([{ key: 'answer', name: '答案', dataType: 'String' }]);
builder.connect(1001, llm.id);
builder.connect(llm.id, 1002);
```

### Generate HTML
```typescript
const html = generateHtmlPage('工作流部署', [{
  type: 'createWorkflow',
  params: { spaceId, name, description, icon: '' }
}]);
await Write({ content: html, filePath: 'workflow.html' });
```

## ⚠️ Important Reminders

1. **Start IDs**: Start node = 1001, End node = 1002
2. **No Direct API**: Always use browser execution tools
3. **Validate Input**: Require spaceId from user
4. **File Structure**: Save HTML to working directory
5. **Return Results**: Provide workflow preview link

## 📁 Key Files

| File | Purpose |
|------|---------|
| `IMPLEMENTATION_GUIDE.md` | **Read this first!** |
| `SKILL.md` | Complete documentation |
| `utils/workflowBuilder.ts` | Build workflows |
| `utils/browserExecutor.ts` | Generate HTML |
| `templates/simple-workflow-creator.html` | HTML template |

## 🚀 Next Steps for AI

1. Read `IMPLEMENTATION_GUIDE.md`
2. Use `WorkflowBuilder` from `utils/workflowBuilder.ts`
3. Use `generateHtmlPage` from `utils/browserExecutor.ts`
4. Follow 5-step workflow
5. Provide clear user instructions

## 🐛 Debugging Tips

- **HTML fails to generate**: Check content is string, not object
- **Workflow creation fails**: Verify spaceId is valid number
- **Nodes not connecting**: Use connect() after all nodes created
- **User can't open HTML**: Ensure they're logged into Nuwax

---

**Last Updated**: 2025-01-25
**Version**: 1.1.0
**Status**: ✅ Ready for Use
