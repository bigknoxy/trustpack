# Lessons Learned

## Format
Each entry captures a failure mode, the detection signal, and a prevention rule.

---

## 2026-06-16 — Bun v1.2.20 regex parser bug

- **Failure mode**: Regex literals with `\(` (escaped open paren) inside non-capturing groups `(?:...)` cause `SyntaxError: Invalid regular expression: missing )` in Bun's parser.
- **Detection signal**: Bun `SyntaxError` on lines with valid regex patterns. Node.js parses the same file without error.
- **Prevention**: Avoid `\(` inside `(?:...)` groups in regex literals. Use `new RegExp()` constructor strings or module-level const with simplified patterns. When debugging, test the regex in isolation first.

## 2026-06-16 — Next.js module resolution boundary

- **Failure mode**: Next.js (Turbopack) build fails with `Module not found` when importing files from outside the project root directory.
- **Detection signal**: `next build` error: `Module not found: Can't resolve '../../../../scanner/scanner'` when the scanner lives outside `trustpack-landing/`.
- **Prevention**: Keep all shared code that Next.js imports inside `trustpack-landing/lib/`. CLI-only scripts can live at project root in `scanner/`.

## 2026-06-16 — poolside API endpoint

- **Failure mode**: Configuring `api.poolside.ai` as the base URL returns 404 or connection errors.
- **Detection signal**: API calls to `https://api.poolside.ai/v1` fail. The correct endpoint is `https://inference.poolside.ai/v1`.
- **Prevention**: Always use `inference.poolside.ai/v1` for poolside inference. Model IDs include the `poolside/` prefix (e.g., `poolside/laguna-m.1`).

## 2026-06-16 — Eval session: build failure on font fetch

- **Failure mode**: Next.js build fails when external font CDN (Google Fonts) is unreachable during `bun run build`.
- **Detection signal**: Build exits with non-zero code on network timeout fetching `fonts.googleapis.com`. No local fallback configured.
- **Prevention**: Add a `fallback` font to the Inter font configuration, or verify network connectivity before build. When troubleshooting, read log files with `cat` not lean-ctx (which compresses and obscures error messages).
- **Cross-ref**: M6 eval — after any error, re-read context before retry rather than retrying blindly.

## 2026-06-17 — Check existing files before creating

- **Failure mode**: Task asked to "Add a Why TrustPack page" but the page already existed at `/why`.
- **Detection signal**: Glob search revealed `app/why/page.tsx` already existed with complete content.
- **Prevention**: Use glob to list all existing pages before creating new ones. Check for existing implementations to avoid duplicate work.
- **Cross-ref**: M4 eval — state goal check out loud to clarify requirements.

## 2026-06-16 — Docker registry network timeout

- **Failure mode**: Docker pull fails with "request canceled while waiting for connection" when registry-1.docker.io is unreachable.
- **Detection signal**: `docker pull owasp/zap2docker-stable` returns timeout errors on DNS lookup or connection.
- **Prevention**: Check network connectivity before attempting Docker operations. Have a documented fallback plan (built-in scanner) ready. For TrustPack, the custom scanner in `lib/scanner.ts` provides sufficient scanning capability for pilot validation.
- **Cross-ref**: M6 eval — after any error, re-read context before retry rather than retrying blindly.
