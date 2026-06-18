# Goal Agent

A goal-driven OpenCode agent with lightweight persistent memory.

## What It Does

- Executes coding tasks with memory across sessions
- Uses `todowrite` for task tracking
- Updates memory after milestones for continuity
- Prefers existing skills/MCP tools over manual work

## Quick Configuration

**Change the model**: Edit `model:` in `.opencode/agents/goal-agent.md` frontmatter

**Change the goal**: Update `mission.md` with a new primary goal

**Adjust permissions**: Modify the permissions section based on your workflow

## Memory System

Files in `.opencode/agent-memory/goal-agent/`:

| File | Purpose |
|------|---------|
| mission.md | Long-lived purpose, current goal, success criteria |
| context.md | Stable facts: environment, constraints, preferences |
| decisions.md | Timestamped decisions (append only) |
| todo.md | Task checklist with status tracking |
| handoff.md | Current state for session resumption |

## When to Make a Separate CLI

- Complex multi-step workflows with independent state
- Frequent invocations from shell scripts
- Need for non-LLM orchestration logic
- Integration with external systems requiring stable APIs

For simple goal-driven work, this agent pattern is sufficient.

## Best Practices

1. **Before changes**: Read memory to understand current state
2. **During work**: Use `todowrite` to track progress
3. **After milestones**: Update `decisions.md` and `handoff.md`
4. **Keep it lean**: Consolidate notes, avoid duplication
5. **Verify**: Run tests/lint before marking tasks complete