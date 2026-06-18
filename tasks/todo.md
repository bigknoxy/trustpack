# Automated Versioning + Vercel Deployments for TrustPack

## Acceptance Criteria
- [ ] Version bumps run via `bun run bump` (default patch), `bun run bump:minor`, `bun run bump:major`
- [ ] Version is tracked in `VERSION` file AND `package.json` AND git tags
- [ ] `CHANGELOG.md` is auto-generated from conventional commit messages
- [ ] Pushes to `main` auto-deploy to Vercel **staging** (preview deployment)
- [ ] Pushing a git tag `v*` auto-deploys to Vercel **production**
- [ ] Existing `ci.yml` is preserved and enhanced with a `lint` script
- [ ] Manual workflow dispatch supports deploying any branch to staging
- [ ] All changes live under `trustpack-landing/`

## Architecture Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Version source of truth | `VERSION` file + git tags | Tags are the Git-native source; `VERSION` allows scripts to read version without running git. Both stay in sync. |
| Changelog generation | Script-based from conventional commits | Avoids dependency on `changesets` or `semantic-release`. Simple, auditable, zero-dependency Bun script. |
| Vercel deploy method | CLI via GHA (`npx vercel`) | Most portable, no third-party action dependency. Works with any Vercel account. |
| Staging vs Production | Vercel Preview vs Production deployments | Vercel's native environment separation. Preview = staging, Production = prod. |
| Version bump trigger | Manual (`workflow_dispatch`) + auto on push to main (patch) | Avoids infinite loops from CI-triggering-commits. Auto-bump on merge-to-main includes `[skip ci]`. |

## Files to Create/Modify

### 1. `trustpack-landing/VERSION` (CREATE)
Single line: `0.1.0`

### 2. `trustpack-landing/CHANGELOG.md` (CREATE)
Structured markdown with sections per version, auto-generated entries.

### 3. `trustpack-landing/package.json` (MODIFY)
Add scripts:
- `"lint": "next lint"`
- `"bump": "bun run scripts/bump-version.ts patch"`
- `"bump:minor": "bun run scripts/bump-version.ts minor"`
- `"bump:major": "bun run scripts/bump-version.ts major"`
- `"version": "node -p \"require('./package.json').version\""`

Also add `"version": "0.1.0"` field.

### 4. `trustpack-landing/scripts/bump-version.ts` (CREATE)
Bun script that:
1. Reads `VERSION` file
2. Parses SemVer and bumps according to argument
3. Updates `VERSION` and `package.json`
4. Fetches commit log since last tag for changelog
5. Generates changelog entry grouped by type (feat, fix, chore, etc.)
6. Git commits the changes and creates annotated tag

### 5. `trustpack-landing/.github/workflows/ci.yml` (MODIFY)
- Add `bun run lint` as a separate job or step
- Keep the structure clean

### 6. `trustpack-landing/.github/workflows/deploy.yml` (CREATE)
Three trigger paths:
1. **Push to main** → Check CI, bump patch version, deploy staging
2. **Push tag v*** → Deploy production
3. **workflow_dispatch** → Manual deploy with branch + environment choice

### 7. `trustpack-landing/CLAUDE.md` (MODIFY)
Document new commands.

### 8. `trustpack-landing/.gitignore` (MODIFY)
Add `.vercel` directory.

## Verification Steps

1. **Script test**: `cd trustpack-landing && bun run bump` → VERSION goes to 0.2.0, CHANGELOG updated, git tag created
2. **CI test**: Push to branch, PR → CI passes with build + lint
3. **Staging deploy**: Push to main → GHA runs, staging URL output in action logs
4. **Production deploy**: `git tag v0.2.0 && git push origin v0.2.0` → GHA deploys to production
5. **Manual deploy**: GitHub UI → Actions → Deploy → Run workflow → pick branch + staging/production

## Required Secrets (add to GitHub repo)
- `VERCEL_TOKEN` — Vercel API token (from Account → Settings → Tokens)
- `VERCEL_ORG_ID` — Vercel org ID (from `~/.vercel/projects.json` or Vercel dashboard)
- `VERCEL_PROJECT_ID` — Vercel project ID (from `~/.vercel/projects.json` or Vercel dashboard)

## Required Vercel Setup
1. Import the `trustpack-landing` directory as a Vercel project
2. Set root directory in Vercel to `trustpack-landing` (since the repo root is the monorepo)
3. Framework preset: Next.js
4. Build command: `bun run build`
5. Output directory: `.next`
6. Disable Vercel's auto-production deployment (we control via GHA)
