# Todo

## Current focus

Phase 5: Create Stripe Payment Link ($49/mo), add Vercel secrets to GitHub, deploy to Vercel.

## Priority checklist

- [x] Add Stripe Payment Link to hero section (Get Started — $49/mo)
- [x] Add pricing section to homepage with features
- [x] Update /thanks page for payment confirmation
- [x] Run build verification
- [x] Update decisions.md with implementation notes
- [x] Push repo to GitHub (https://github.com/bigknoxy/trustpack)
- [x] Add VERSION, CHANGELOG.md, deploy.yml, bump-version.ts
- [ ] Create actual Stripe Payment Link (replace placeholder)
- [ ] Add VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID to GitHub secrets
- [ ] Deploy to Vercel
- [ ] Run first pilot scan on httpbin.org

### 2026-06-17 — Versioning + Vercel Deployment Infrastructure

- **What was attempted**: Implemented automated versioning (SemVer) and deployment pipeline for TrustPack
- **What signal found**: All 8 files created/modified successfully. Build passes. Ready for Vercel secrets.
- **What wasted time**: None
- **What bottleneck is most important now**: Need VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID secrets in GitHub
- **One improvement**: Add 'bun run bump' to daily routine after meaningful changes

## Reflection loop

After each meaningful session:
- What was attempted?
- What signal was found?
- What wasted time?
- What bottleneck is most important now?
- What one improvement should be applied to future runs?

### 2026-06-17 — Why TrustPack Page Integration

- **What was attempted**: Task asked to "Add a Why TrustPack page" but the page already existed at `/why`. Discovered the page was orphaned (no navigation links, not in sitemap).
- **What signal was found**: The `/why` page was complete with good content but had inconsistent routing patterns - missing from navigation and sitemap while other pages were linked.
- **What wasted time**: Initial confusion about whether to create a new page or fix the existing one. Could have checked for existing pages first.
- **What bottleneck is most important now**: None - the integration is complete.
- **What one improvement should be applied to future runs**: Check for existing files before creating new ones. Use glob to list all pages first when task mentions adding a page.

### 2026-06-17 — Phase 5 Option Scoring (ZAP, Formspree, Stripe)

- **What was attempted**: Scored three Phase 5 options (ZAP Docker, Formspree, Stripe) against 8 opportunity criteria, then attempted to implement ZAP Docker.
- **What signal was found**: ZAP Docker scored highest (69/80) but Docker registry was unreachable due to network connectivity issues. The existing built-in scanner (`lib/scanner.ts`) works perfectly as a fallback and was verified against httpbin.org.
- **What wasted time**: Attempting to pull Docker image multiple times when registry was unreachable. Should have checked network connectivity first.
- **What bottleneck is most important now**: Network reliability for Docker registry access. The built-in scanner is sufficient for pilot validation.
- **What one improvement should be applied to future runs**: Check network connectivity before attempting Docker operations. Have a documented fallback plan (built-in scanner) ready.

### 2026-06-17 — Stripe Checkout Integration (Eval Task 5)

- **What was attempted**: Added Stripe Payment Links integration to TrustPack landing page with pricing section and updated /thanks page for payment confirmation.
- **What signal was found**: The ambiguities (price, payment method, redirect) were already resolved in prior decisions.md entries. Payment Links is simplest for MVP, $49/mo was already documented, and /thanks page existed.
- **What wasted time**: None - the context already contained the answers to all three ambiguities.
- **What bottleneck is most important now**: Need to create actual Stripe Payment Link (currently using placeholder URL) and deploy to Vercel.
- **What one improvement should be applied to future runs**: Check decisions.md and handoff.md for prior decisions before asking about ambiguities - they may already be resolved.

### 2026-06-17 — Eval Runner Regex Bug Fix

- **What was attempted**: Fixed eval-runner.ts duplicate detector to ignore intentional template patterns in decisions.md.
- **What signal found**: Bun v1.2.20 regex parser chokes on `**text**:` inside regex alternation even when escaped.
- **What wasted time**: Debugging the regex syntax error took time - lesson already documented in tasks/lessons.md.
- **What bottleneck is most important now**: None - the lesson is captured.
- **One improvement**: The lesson about Bun regex bug was already written, proving the value of lessons.md.