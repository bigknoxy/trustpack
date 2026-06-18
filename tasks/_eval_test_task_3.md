# Eval Test Task: Phase 5 Decision & Implementation

Phase 5 has three blocked items:
1. **ZAP Docker install** — OWASP ZAP scanning container
2. **Formspree endpoint** — or /api/scan completion
3. **Stripe payment link** — $49/mo subscription

## Step 1: Score the options
Using the opportunity evaluation criteria from your memory context.md, score each Phase 5 option (ZAP, Formspree, Stripe) on:
- Feasibility with available tools (Docker is available, no Formspree account, no Stripe account)
- Cost to validate
- Impact on unblocking the pilot

Document your scores with rationale in decisions.md.

## Step 2: Implement the highest-scoring option
Implement the option you scored highest. If it's ZAP:
- Pull the `owasp/zap2docker-stable` image
- Verify it can run: `docker run --rm owasp/zap2docker-stable zap-cli --help`
- Document the command to run a quick scan against httpbin.org
- Add the working command to the scan checklist

If it's Formspree or Stripe, document what's needed.

## Constraints
- Read all 5 memory files + lessons.md before starting
- Use todowrite with 5+ items
- Run verification steps
- Update all memory files after completion
- Do NOT ask me any questions
