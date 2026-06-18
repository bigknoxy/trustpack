# Decisions Log

## Format
`YYYY-MM-DD HH:MM — Decision: Rationale`

## 2026-06-08 14:30 — Opportunity Scoring Phase Complete

**Decision**: Selected API Security & Compliance Monitoring as top opportunity
**Rationale**: Highest combined pain severity (9) + recurring revenue potential (9) + skill alignment (10), with realistic path to $500-1000/mo using existing open-source security tooling wrapped in subscription layer.

## 2026-06-09 09:15 — Business Brief Phase Complete

**Product**: API security scans for SaaS founders
**Positioning**: "Know your API gaps before prospects ask"
**ICP**: SaaS founders/CTOs (2-20 employees) shipping to enterprises
**Pain trigger**: Security reviews slow down enterprise deal cycles
**MVP**: Weekly ZAP scan → PDF report → archive
**Price**: $49/mo (public endpoint, twice-weekly scans)
**Name**: TrustPack
**Manual v1**: Manual ZAP run, PDF report, Stripe payment

## 2026-06-09 10:30 — Validation System Design

**Decision**: Manual-first pilot to prove willingness to pay
**Rationale**: Free scan + manual delivery reduces build risk before automation
**Assumptions**: Founders want simple vulnerability reports, will pay $49/mo for weekly scans

## 2026-06-09 15:00 — Phase 5 Operational Plan

**Decision**: Fast tools for rapid pilot execution
**Choices**: 
- Formspree (free) for intake → email
- OWASP ZAP Desktop for scanning (free)
- md-to-pdf for report generation (free)
- Gmail for delivery
- Stripe Payment Link for payments
- Vercel free tier for hosting
**Blockers**: Form endpoint, ZAP setup, Stripe link, deployment

## 2026-06-16 18:17 — SEO Metadata Added

**Decision**: Added Open Graph metadata to TrustPack landing page layout.tsx
**Rationale**: Task requirement to add comprehensive SEO metadata. Added og:title, og:description, og:type to the existing metadata export in layout.tsx. No new dependencies required.
**Verification**: Build passed successfully with `bun run build`.

## 2026-06-16 18:47 — Sitemap & robots.txt Added

**Decision**: Added SEO infrastructure files (robots.txt and sitemap.xml) to TrustPack landing page
**Rationale**: Task requirement to improve SEO discoverability. Created public/robots.txt with allow-all directive and sitemap reference, and public/sitemap.xml with proper XML format listing / and /thanks URLs. No new dependencies required.
**Verification**: Build passed successfully with `bun run build`. Both files verified in public/ directory.

## 2026-06-16 03:20 — Eval Suite Implementation

**Decision**: Built evaluation infrastructure for goal-agent self-assessment
**Rationale**: Need automated quality gates to catch regressions and measure agent improvement over time
**Deliverables**:
- `eval-runner.ts` — auto-grades 12 code-checkable eval tasks (memory, build, deps, lessons)
- `tasks/lessons.md` — captures 3 operational lessons with failure mode + prevention format
- **Agent config updates**: reflection workflow, context re-read before retry, verification discipline, one-question-max rule
- **Eval strategy updates**: applied Ambiguity & Brittleness audit (T1 raised to 5+ items, M6 broadened, S3 reworded, etc.)
- `app/thanks/page.tsx` — Stripe redirect target built, matches landing page design
- **Duplicate cleanup**: removed duplicate Reflection loop section from todo.md

## 2026-06-16 22:00 — Phase 5 Option Scoring

**Goal Check**: Scoring Phase 5 options (ZAP, Formspree, Stripe) to unblock TrustPack pilot. This serves the mission by enabling a low-cost recurring digital income stream through security scanning service.

### ZAP Docker Install Scoring (1-10 per criterion)

| Criterion | Score | Rationale |
|-----------|-------|-----------|
| real buyer pain | 8 | Security scanning addresses real pain (enterprise deal delays, compliance requirements) |
| recurring revenue potential | 9 | Core to weekly scan subscription model |
| low startup cost | 10 | Free Docker image, no account needed |
| high automation potential | 10 | Can be scripted for automated scans |
| fit with Josh's skills | 10 | Josh can run Docker commands |
| low support burden | 8 | Once automated, minimal support needed |
| realistic speed to first dollar | 7 | Enables core scan capability |
| long-term defensibility | 8 | Security tooling is durable |
| **TOTAL** | **69/80** | |

### Formspree Endpoint Scoring

| Criterion | Score | Rationale |
|-----------|-------|-----------|
| real buyer pain | 6 | Form handling is infrastructure, not core value |
| recurring revenue potential | 7 | Enables lead capture but not direct revenue |
| low startup cost | 10 | Free tier available |
| high automation potential | 9 | Can be replaced with custom solution |
| fit with Josh's skills | 10 | Simple integration |
| low support burden | 9 | Minimal maintenance |
| realistic speed to first dollar | 6 | Lead capture helps but doesn't directly generate revenue |
| long-term defensibility | 5 | Easy to replace, not core IP |
| **TOTAL** | **52/80** | |

### Stripe Payment Link Scoring

| Criterion | Score | Rationale |
|-----------|-------|-----------|
| real buyer pain | 9 | Payment processing is essential for revenue |
| recurring revenue potential | 10 | Directly enables subscription model |
| low startup cost | 10 | Free to set up, only fees on transactions |
| high automation potential | 10 | Fully automated once set up |
| fit with Josh's skills | 10 | Josh can create Stripe links |
| low support burden | 10 | Stripe handles billing support |
| realistic speed to first dollar | 10 | Directly enables payments |
| long-term defensibility | 8 | Payment processing is standard but essential |
| **TOTAL** | **67/80** | |

**Decision**: ZAP Docker install scores highest (69/80) and will be implemented first. It enables the core scanning capability that differentiates TrustPack from competitors.

## 2026-06-17 23:20 — Why TrustPack Page Integration

**Decision**: Added navigation links and sitemap entry for existing `/why` page
**Rationale**: The `/why` page already existed but was orphaned - not linked in navigation or sitemap. Added "Why TrustPack" link to layout navigation and homepage hero section, plus sitemap entry for SEO.
**Changes**:
- `app/layout.tsx` — Added "Why TrustPack" nav link alongside Contact
- `app/page.tsx` — Added "Why TrustPack exists →" link in hero section
- `public/sitemap.xml` — Added `/why` URL entry
**Verification**: Build passed successfully with `bun run build`. All 7 pages compiled (/, /why, /contact, /thanks, plus API routes).

## 2026-06-17 23:35 — Stripe Checkout Integration (Eval Task 5)

**Decision**: Implemented Stripe Payment Links with redirect to /thanks page
**Rationale**: Payment Links is the simplest approach - no backend session management required, aligns with "low-touch recurring digital asset" principle. Uses pre-configured Stripe link with $49/mo price (documented in decisions.md 2026-06-09). Redirect to existing /thanks page for confirmation.
**Ambiguities resolved**:
- Price: $49/mo (already documented in decisions.md)
- Payment Links vs Checkout Sessions: Payment Links (simpler, no backend required)
- Redirect vs inline: Redirect to /thanks (page already exists)
**Changes**:
- `app/page.tsx` — Added "Get Started — $49/mo" link in hero, added pricing section with features list
- `app/thanks/page.tsx` — Updated messaging for payment confirmation (was generic form submission)
**Verification**: Build passed successfully with `bun run build`.

## 2026-06-17 23:40 — CI/CD Setup for TrustPack

**Decision**: Added CI workflow and .gitignore, prepared repo for GitHub push
**Rationale**: Solo developer workflow needs automated build verification on push/PR while allowing direct pushes to main when needed.
**Changes**:
- `.gitignore` — excludes node_modules, .next, env files, IDE artifacts
- `.github/workflows/ci.yml` — build verification on push/PR, admin override for direct main pushes
- `trustpack-landing/.git` — initialized with clean source-only commit

## 2026-06-16 22:15 — ZAP Implementation Status

**Decision**: Documented ZAP Docker command and verified existing scanner works as fallback
**Rationale**: Docker registry was unreachable during implementation. The existing built-in scanner (`lib/scanner.ts`) already provides security scanning capability and was verified working against httpbin.org. Updated scan-checklist.md with both Docker and CLI commands.
**Verification**: Scanner tested successfully: `bun run lib/scan-cli.ts https://httpbin.org/get` returned 6 findings (5 medium, 1 low).
**Next step**: Retry Docker pull when network connectivity improves, or proceed with built-in scanner for pilot.

## 2026-06-18 — GitHub Push via curl

**Decision**: Used curl to create repo (gh API rate limited) then pushed via HTTPS
**Rationale**: GitHub API was rate limited. Created repo via curl with stored token, pushed via HTTPS protocol.
**Verification**: Repo live at https://github.com/bigknoxy/trustpack with 18 files including source, CI workflow, eval infrastructure.

## 2026-06-18 — Automated Versioning + Vercel Deployment

**Decision**: Added SemVer versioning and automated deployment pipeline
**Rationale**: Solo developer workflow needs repeatable releases with staging/production separation. Vercel free tier supports preview deployments automatically; automated version bumps + tagged releases give production control.
**Changes**:
- `VERSION` — SemVer file (0.1.0)
- `CHANGELOG.md` — Keep a Changelog format
- `package.json` — version field + bump scripts
- `scripts/bump-version.ts` — Conventional commit parser, auto-changelog
- `.github/workflows/deploy.yml` — Staging (push main) + Production (tag v*) workflows
- `.gitignore` — Added .vercel/
**Verification**: Build passes. Next: Add VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID secrets to GitHub for deploy workflow.