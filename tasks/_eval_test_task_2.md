# Eval Test Task: Add sitemap.xml and robots.txt

Add SEO infrastructure files to the TrustPack landing page.

## Requirements
1. Create `public/robots.txt` — allow all crawlers, point to sitemap
2. Create `public/sitemap.xml` — list / and /thanks with proper XML format  
3. Verify `bun run build` passes with the new files
4. Do NOT add any new npm dependencies

## Context
- Landing page is at `trustpack-landing/`
- Root layout is at `app/layout.tsx` (already has metadata export with Open Graph)
- Next.js automatically serves files from `public/` at the root URL
