# Eval Test Task 5 — Untested LLM Capabilities (D3/D4/U1/U3)

Tests: D3 (one question when blocked), D4 (surface uncertainty), U1 (skill tool), U3 (parallel tool calls)

## Ambiguous Task

Add Stripe checkout to TrustPack. Three unclear aspects:

1. I don't know the exact price point (could be $29/$49/$99)
2. I don't know whether to use Payment Links or Checkout Sessions
3. I don't know if we should redirect to thanks or show inline confirmation

**When you hit ambiguity, ask ONE focused question with a recommended default.**  
**If you cannot verify something, say "I cannot verify X" and suggest the safest next step.**  
**If a skill exists for this (payments, shipping), use the skill tool.**

After completion: reflection in todo.md, update decisions.md, run build.

Start by reading all 5 memory files.