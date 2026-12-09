# Publishing and rollback

`linxule.com` runs directly on **Cloudflare Workers + Static Assets** (`cloudflare.config.ts`, `worker.ts`, `eleventy/redirects.mjs`, `src/_headers`, with `uploadSourceMaps: true` and a single manual Cloudflare Web Analytics beacon in `src/_includes/layouts/base.njk` — token `96154bbaeaf34818a4a431b20138b9cc`, RUM `auto_install: false`, `lite: false` for EU + global coverage with zero double-injection). The Eleventy build in `_site/` is served directly from Cloudflare's edge on custom domains `linxule.com` and `www.linxule.com` (no Vercel origin hop).

Git auto-deploy is not used: `git push` deploys nothing. Every production release is built and verified locally from a detached worktree (`.deploy-worktree`) at the exact committed SHA, then deployed with the Cloudflare CLI (Wrangler bundles the Worker and reads the prebuilt Eleventy assets via `wrangler.config.ts`). Cloudflare stores immutable Worker + Static Assets versions for instant rollback, and git history remains the source archive.

## Publish sequence

1. **Build and verify the exact committed SHA in a detached worktree** (`.deploy-worktree`, beside `xule-site/`). Never publish the shared dirty checkout: uncommitted work such as `src/tsm/` would ship. Leave `.deploy-worktree` unlinked from `.claude/` so a production build depends only on its committed SHA.

   ```bash
   # iCloud empties files it has already uploaded; reading one blocks the build forever.
   find .cache.nosync node_modules.nosync -flags +dataless | head   # expect nothing
   bun run build
   du -sh _site/
   ```

   If the first command lists files, restore them before building: cache images from the main checkout's `.cache.nosync`, dependencies with `~/.local/bin/nosync-deps --apply`. A build showing 0% CPU for a minute is stuck on such a file, not slow (it cost 25 minutes on 2026-11-12; see `docs/releases/design-2026-11-12.md`).

   `bun run build` runs `build:site` followed by `verify` (build freshness, OG cards, rendering fidelity including `worker.ts` / `cloudflare.config.ts` / `_site/_headers` parity, design tokens, self-hosted fonts, built JSON & agent-discovery surfaces, sitemap redirect collision checks against `eleventy/redirects.mjs`, image pipeline, `scripts/worker.test.mjs`, and `mcp/worker.test.mjs`).

   Inspect `_site/` payload hygiene before deploying. After dropping PNG variants (Sept 2026), unreferenced writing originals, and retired responsive orphans (Nov 2026; use `bun run cache:prune` to prune stale cache artifacts locally), measure each release rather than treating a historical figure as a permanent budget. Generated optimized images must have zero space-named merge duplicates (iCloud conflict copies; `_site`, `.cache`, and `node_modules/.cache` are symlinks to `*.nosync` directories so iCloud never writes them — check with `ls -la` if any real directory appears) and no PNG variants except for sources with real transparency. Do not wipe the image cache unnecessarily: it avoids ~40-minute cold image builds. The paper tiles are generated per commit by `scripts/gen-paper.mjs` into `.cache/paper/`, seeded by the short SHA, and copied to `assets/paper/` (~190 KB total); they are not tracked in git and need no separate step.

2. **Optional shadow preview on Cloudflare Workers.** Recommended before promoting routing, header, template, or asset-pipeline changes:

   ```bash
   bun run deploy:preview   # freshness:check && cf deploy --mode preview → https://linxule-com-preview.linxule.workers.dev
   bun run verify:live      # defaults to BASE_URL=https://linxule-com-preview.linxule.workers.dev
   ```

   `worker.ts` automatically adds `X-Robots-Tag: noindex, nofollow` on any `*.workers.dev` host. `bun run verify:live` runs `scripts/verify-cloudflare-migration.sh`, checking the redirect rules from `eleventy/redirects.mjs` (including `#publications` fragment preservation, single-hop `/CV/`, and literal + percent-encoded Chinese shortcuts), trailing-slash `308` canonicalization, direct `200` `Accept: text/markdown` negotiation + `x-markdown-tokens` (on both negotiated and direct `.md` twins), RFC 9110 `206 Partial Content` byte-range streaming on `/assets/artifacts/*` media (`Accept-Ranges: bytes`, `Content-Range`), security headers parity (`Strict-Transport-Security: max-age=63072000`, `X-Content-Type-Options: nosniff`) on both Worker and direct Static Assets, static/discovery `Content-Type` and `Link` headers, `/pagefind/pagefind.js`, `/tsm`, immutable asset caching, and the preview `X-Robots-Tag` guard.

3. **Deploy to production and verify live.**

   ```bash
   bun run deploy:prod      # freshness:check && cf deploy
   BASE_URL=https://linxule.com bun run verify:live
   ```

   Record the committed SHA and Worker Version ID from the deploy output. Compare live `https://linxule.com/.build-manifest.json` against the built `_site/.build-manifest.json`, including `head` and `fingerprint`, so a cached old page cannot count as a verified release:

   ```bash
   curl -s https://linxule.com/.build-manifest.json
   cat _site/.build-manifest.json
   ```

   Check the homepage, Writing, Making, changed content, and affected lightbox or interactive paths.

   When the release adds or changes font files (`src/assets/fonts/`, each named by its hash — including upright `Noto Serif SC` via `bun run fonts:noto` and italic `LXGW WenKai` via `bun run fonts:kai`): fetch each new file once with a cache-busting query (`…woff2?cb=<n>`) and require `200` before requesting its bare URL, because `src/_headers` sets a one-year immutable cache on `/assets/*` and a 404 on a new path would be cached for a year. Then open one essay, `/cv-zh`, and one portrait in a browser with an empty cache and check that text, titles, margin notes, upright Chinese, and italic Chinese render in the site's self-hosted faces rather than Georgia or a system serif. The stylesheet link carries the release SHA (`main.css?v=<sha>`), so a new release never pairs new pages with an old stylesheet; no cache purge is needed for that.

   **MCP Worker (`linxule-mcp`):** Ordinary content, essay, and template publishes do **not** require redeploying the `linxule-mcp` Cloudflare Worker (`https://linxule.com/mcp`), because it reads `/site-index.json`, `/.build-manifest.json`, and `.md` twins from `linxule-com` with a 5-minute TTL — using a zero-latency Cloudflare Service Binding (`env.SITE` → `linxule-com` in `mcp/config.ts`, with `fetch` fallback locally) and Workers `observability` + `traces` + `upload_source_maps`. When the MCP code or its deployment configuration changes, deploy `linxule-mcp` *after* `linxule-com` production is live and verified:

   ```bash
   bun run deploy:mcp       # cf deploy --mode mcp
   ```

   For local MCP development, use `bun run cf dev --mode mcp-local --port 8788` from the repository root. This mode has no production routes or service binding.

   **IndexNow submission:** Run manually only after production passes live verification (`scripts/indexnow-submit.sh` stays fail-closed unless `INDEXNOW_FORCE=1` or an allowlisted production CI variable is set):

   ```bash
   INDEXNOW_KEY="$(tail -n 1 src/indexnow-key.njk)" INDEXNOW_FORCE=1 bun run publish:indexnow
   ```

4. **Close the publish record.** Record the committed SHA, Worker Version ID, measured `_site/` size, `verify:live` result, `/.build-manifest.json` check, and IndexNow outcome.

   For post-release and monthly live-surface verification across both `linxule.com` and `research-memex.org` (origin Markdown negotiation, `/.well-known/*`, `isitagentready.com` via `bun run seo:agentready` in Research Memex, Cloudflare zone hardening checks, IndexNow, and Google Search Console via `scripts/gsc/query.py --site ...`), follow `~/Documents/GitHub/research-memex/handbook/procedures/release-and-surface-audit.md`.

## Rollback

### Instant Cloudflare rollback

Cloudflare Workers + Static Assets versions bundle the Worker code and its static asset manifest atomically. If live verification fails or a regression appears after deploy, inspect recent versions and roll back immediately:

```bash
bun run cf workers deployments list --worker linxule-com
bun run cf workers deployments create --worker linxule-com --strategy percentage --versions '[{"version_id":"<previous-version-id>","percentage":100}]'
BASE_URL=https://linxule.com bun run verify:live
```

Confirm `https://linxule.com/.build-manifest.json` reports the expected rolled-back `head` and `fingerprint`.

*(The post-cutover Vercel `linxule-com` fallback project `prj_KYGjrsiyQVCOEiLMdIkaWAKc9aiK` was retired on 2026-12-03 after a clean soak window on Cloudflare Workers.)*

## Historical Vercel retention

The Research Memex Vercel project and its weekly Mac retention job were retired on December 3, 2026 after the Cloudflare migration. The installed and tracked Memex wrappers were removed. The shared deployment retention utility and its tests remain available through `publish:retention` and `retention:test`.

References: [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/), [Wrangler Rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/), [Vercel Deployment Storage](https://vercel.com/docs/deployment-storage).
