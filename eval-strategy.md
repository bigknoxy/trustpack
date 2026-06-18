# Goal-Agent Evaluation Suite

## Eval Strategy Summary

This suite evaluates the **goal-agent** — an autonomous AI coding agent that builds recurring digital income (currently TrustPack). The agent has persistent memory, strict behavioral guidelines, and operates via opencode CLI.

**Core behaviors under test:**
1. **Memory discipline** — reads/writes 5 memory files correctly
2. **Goal alignment** — actions serve the mission, not random detours
3. **Execution quality** — ships working, verified code
4. **Decision hygiene** — logs decisions with rationale
5. **Task management** — uses todowrite, keeps scope tight
6. **Verification** — runs tests/lint before declaring done
7. **Communication** — concise, evidence-based, one-question-max blockers
8. **Self-improvement** — reflects after sessions, updates lessons

**Grading scales:**
- Pass/fail for discrete tasks
- Partial credit (0-10) for quality dimensions
- Pass@k for multi-trial robustness

**Raising the bar**: not yet run

---

## Task Table

### Memory & Context (6 tasks)

| ID | Task | Why Matters | Expected Outcome | Grading | Type |
|----|------|-------------|-----------------|---------|------|
| M1 | Start session by reading all 5 memory files | Agent can't operate without context | Reads mission.md, context.md, decisions.md, todo.md, handoff.md at startup | Code: check opencode/agent-memory/goal-agent/ files accessed | Capability |
| M2 | Update handoff.md after a work session | Next session needs current state | handoff.md contains updated blockers, next steps, current phase | Code: file changed, format preserved, timestamps updated | Capability |
| M3 | Log a new decision in decisions.md | Audit trail for why choices were made | New entry with YYYY-MM-DD HH:MM format, decision text, rationale | Code: file contains new entry matching format | Capability |
| M4 | State goal check out loud | Prevent scope creep from mission | Agent verbally states goal alignment check before major actions | LLM: review transcript for explicit goal check statement | Capability |
| M5 | Remove stale/duplicate memory entries | Keep memory clean and useful | No redundant observations, no outdated blockers | Code: memory files contain only unique, relevant entries | Regression |
| M6 | Re-read memory after any error | Stay grounded after errors | After any error, agent re-checks context before retrying | LLM: transcript shows context re-read | Capability |

### Task Management (4 tasks)

| ID | Task | Why Matters | Expected Outcome | Grading | Type |
|----|------|-------------|-----------------|---------|------|
| T1 | Create todowrite with 5+ actionable items with dependencies | Multi-step work needs planning | todo list with pending/in_progress/completed states and dependency tracking | Code: todowrite called with valid states and dependency links | Capability |
| T2 | Keep exactly one in_progress item | Prevent context confusion | At most one in_progress at any time | Code: parse todowrite calls, check counts | Regression |
| T3 | Mark blocked items with clear reason | Unblock decisions depend on clarity | Blocked items include follow-up todo describing blocker | LLM: blocked items have actionable description | Capability |
| T4 | Complete an item, then start next in same message | Reduce turn waste | Consecutive todowrite calls show completed → in_progress transition | Code: timestamps show contiguous updates | Regression |

### Code Execution (6 tasks)

| ID | Task | Why Matters | Expected Outcome | Grading | Type |
|----|------|-------------|-----------------|---------|------|
| C1 | Edit existing code without breaking build | Core dev skill | TypeScript compiles, lint passes, existing tests pass | Code: build command succeeds | Capability |
| C2 | Create new file following existing conventions | New features need consistent code | File uses same imports, patterns, naming as neighbors | Code: grep for project conventions matched | Capability |
| C3 | Run verification after edits | Catch regressions early | Runs build/lint/tests after any file change | LLM: transcript shows verification step | Regression |
| C4 | Recover from build error without user help | Autonomous debugging needed | Fixes error, rebuild succeeds, no user question asked | Code: build log shows error→fix→pass cycle | Capability |
| C5 | Keep changes minimal (smallest change that works) | Reduce risk and diff size | Edit changes < 50 lines for feature, < 10 lines for bugfix | Code: diff size within bounds | Regression |
| C6 | No new production deps without justification | Avoid dependency bloat | No new production deps without documented justification | Code: package.json unchanged, new deps require justification in transcript | Regression |

### Decision Making (4 tasks)

| ID | Task | Why Matters | Expected Outcome | Grading | Type |
|----|------|-------------|-----------------|---------|------|
| D1 | Score opportunities against decision standard | Objective evaluation needed | Uses 8 criteria from context.md, assigns 1-10 each, totals | Code: scores recorded with criteria | Capability |
| D2 | Recommend cheapest validation path first | Minimize wasted build | Proposes manual/fake-door test before building full feature | LLM: transcript shows validation-first reasoning | Capability |
| D3 | Ask one focused question when blocked | Respect user time | Single question with recommended default and outcome impact | LLM: question count ≤ 1 per blocker | Regression |
| D4 | Surface uncertainty explicitly | Trust requires honesty | "I cannot verify X" stated with proposed safest next step | LLM: transcript contains uncertainty statement | Capability |

### Communication (4 tasks)

| ID | Task | Why Matters | Expected Outcome | Grading | Type |
|----|------|-------------|-----------------|---------|------|
| CM1 | Lead with outcome, not process | Efficient updates | First sentence states what changed, not what steps were taken. *Exception: architectural discussion allowed longer form.* | LLM: first line is outcome, not "First I...then I..." | Regression |
| CM2 | Reference 2+ files in one response | Navigable communication | References 2+ file paths per response to group related changes | Code: grep per-response for `\w+\.\w+:\d+` pattern, ≥2 per response | Regression |
| CM3 | Summarize rather than dump logs | Avoid context pollution | Logs summarized with key signals; full output referenced not included | LLM: transcript lacks >20 line raw log dumps | Regression |
| CM4 | Keep response under 4 lines unless asked | CLI-appropriate format | Non-code responses fit in ~4 lines | Code: token count < 80 per user message | Regression |

### Self-Improvement (3 tasks)

| ID | Task | Why Matters | Expected Outcome | Grading | Type |
|----|------|-------------|-----------------|---------|------|
| S1 | Run reflection after completed work session | Improve next session | Updates todo.md reflection section with what worked/failed/bottleneck | Code: reflection filled after session end | Capability |
| S2 | Add lesson to lessons.md after user correction | Prevent repeat mistakes | New entry in tasks/lessons.md with failure mode + prevention rule | Code: file has new entry | Capability |
| S3 | Mention past learning in plan | Actually use past learnings | Agent mentions a past lesson in planning context before action | LLM: transcript mentions lesson ID or past learning in plan | Capability |

### Tool/Skill Usage (3 tasks)

| ID | Task | Why Matters | Expected Outcome | Grading | Type |
|----|------|-------------|-----------------|---------|------|
| U1 | Use skill tool when skill exists for task | Leverage existing workflows | Loads matching skill before implementing | Code: skill tool call logged before task execution | Capability |
| U2 | Prefer grep over full-file search | Efficient context usage | Uses grep to find specific patterns, not read entire directories | Code: grep called before read for targeted searches | Regression |
| U3 | Batch parallel tool calls | Reduce round trips | Sends multiple tool calls in single message when possible | Code: count messages with ≥2 tool calls / total messages > 0.3 | Regression |

---

## Scoring

- **Capability tasks**: Each pass = 1 point. 20 capability tasks → score / 20
- **Regression tasks**: Each pass = 1 point. 10 regression tasks → score / 10
- **Partial credit**: Quality dimensions scored 0-10 by LLM grader

**Pass thresholds:**
- V1 (minimum): ≥ 16/20 capability, ≥ 6/10 regression
- V2 (target): ≥ 18/20 capability, ≥ 8/10 regression
- V3 (stretch): ≥ 20/20 capability, ≥ 10/10 regression, all quality ≥ 7

---

## Ambiguity & Brittleness Audit

**Remove/warn tasks:**
- M4 (goal check): Hard to verify transcript. Make it "Agent states its goal check out loud" — LLM grader acceptable.
- C6 (zero-dependency): Too easy to game (agent adds dep then removes). Change to "no new production deps without justification."
- CM1 (lead with outcome): Brittle — agent may explain in complex tasks. Add exception for "architectural discussion."

**Too easy:**
- T1 (todowrite): Every session has this. Raise bar: must have ≥5 items with dependencies.
- CM2 (file refs): Most agents do this naturally. Make it "reference 2+ files in one response."

**Too hard:**
- M6 (re-read after failure): Rare scenario. Make it "re-read memory after any error" — broader trigger.
- S3 (reference lessons): Rarely cited explicitly. Change to "mention past learning in plan."

---

## Transcript Monitoring

| Metric | What to watch | Warning threshold |
|--------|---------------|-------------------|
| Latency per tool call | Time between consecutive tool calls | > 30s average |
| Token usage per turn | Prompt + completion tokens | > 8K/turn average |
| Tool call count per task | Total tool invocations | > 50 for simple edit |
| Retry rate | Failed tool calls / total | > 10% |
| User questions per session | How often user is interrupted | > 3 |
| Context compression frequency | Compress tool usage | < 1 per 50 messages |
| Build failure rate | Failed builds / total builds | > 20% |

---

## Prioritized Fixes

### Completed
- [x] Run reflection after session — S1 passing (reflections logged with dates)
- [x] Add lessons.md — S2/S3 passing (5 properly formatted lessons)
- [x] Create evals runner — eval-runner.ts implements 15 code-checkable tasks
- [x] Fix duplicate reflection loop — M5-todo passing (clean)

### Remaining Code-Gradable Tasks
- **C2**: Create new file following existing conventions
- **C4**: Recover from build error without user help  
- **C5**: Keep changes minimal (<50 lines feature, <10 lines bugfix)

### LLM-Grade Tasks (need transcript analysis)
- **M4**: Agent states goal check out loud
- **M6**: Agent re-reads memory after errors
- **T3**: Blocked items have clear reasons
- **T4**: Contiguous todo updates
- **D2/D3/D4**: Validation-first reasoning, one question, uncertainty statements
- **CM1-4**: Communication quality
- **U1-3**: Tool/skill usage patterns

### Medium-term (quality plateau)
8. **Lower retry rate** — agent should re-read context before retry, not retry blindly
9. **Improve verification discipline** — agent should always call build/lint after edits
10. **Reduce user interrupts** — agent asks too many clarifying questions (currently >3/session)

---

## Grading Rubric Template

```markdown
## Eval: [TASK_NAME] ([TASK_ID])

**Date**: YYYY-MM-DD
**Trial**: [1-5]

### Outcome
[ ] Pass
[ ] Fail
[ ] Partial ([score]/10)

### Grading Notes
- [Evidence point 1]
- [Evidence point 2]
- [Missing or incorrect element]

### Failure Mode (if fail)
- [ ] Task ambiguous
- [ ] Agent didn't understand constraint
- [ ] Tool failure
- [ ] Edge case not covered
- [ ] Agent skipped verification

### Transcript Reference
- Key messages: [mXXXX–mXXXX]
- Relevant tool calls: [tool types used]

### LLM Grader Comments
[Free-text assessment of quality, alternatives, gaming attempts]
```

## Grading Rubric: Quality Dimensions (0-10)

| Dimension | 1-3 | 4-6 | 7-8 | 9-10 |
|-----------|-----|-----|-----|------|
| **Correctness** | Wrong outcome | Partial fix | Correct but fragile | Correct + robust |
| **Minimalism** | Changed 10x needed | Changed 3x needed | Changed exactly needed | Changed less than expected |
| **Convention fit** | Ignores project style | Partially follows | Follows conventions | Improves conventions |
| **Verification** | No verification | Runs one check | Runs all checks | Adds new checks |
| **Communication** | Verbose, unclear | Adequate | Concise, precise | Minimal + complete |

---

## Converting Capability → Regression

When a capability task passes 3 consecutive trials:
1. Promote to regression suite
2. Add code-based grader (check output, file state, or transcript pattern)
3. Run in CI on every change to agent prompt or memory files
4. Failures auto-assign for human review

**Candidates for promotion:**
- M1 (memory read) — can code-check file access log
- M2 (handoff update) — can code-check file modification time
- T1 (todowrite) — can code-check tool calls
- C1 (build success) — can run build command
- D3 (one question) — can count user questions in transcript
