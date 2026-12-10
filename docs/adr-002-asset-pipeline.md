# ADR-002: Asset pipeline (R2-backed images)

Date: 2026-12-10

## Context

Images are served from the R2 bucket `plump-id-asset` via `asset.plump.id` (provisioned in `infra/index.ts`). We need scripts to pull/push assets, and decisions on optimization and naming.

## Decisions

1. **Source of truth is `asset/` at repo root, NOT committed.** The directory is gitignored. The bucket's `original/` prefix is the canonical home of original files; a fresh clone starts empty and uses `asset:pull` to fetch originals. Originals exist for reference only — they are never served; the site always references optimized files via `${VITE_ASSET_URL}/<name>`, where `VITE_ASSET_URL` already includes the `min/` prefix (dev: `http://localhost:5173/min`, prod: `https://asset.plump.id/min`), so components never write the prefix themselves.

2. **Tooling: TypeScript + `@aws-sdk/client-s3`** (npm dependency, part of the repo — users only need `npm install`, no external binary). Talks to R2 via the S3 API using the Cloudflare access key + secret from `.env`. Shared logic lives in `script/` as Node modules, invoked via npm scripts.

3. **Optimization is incremental, shared by dev and push.** `asset:optimize` converts originals in `asset/original/` (png/jpg/webp/avif) to WebP using **sharp**, writing only files that are missing or outdated in `asset/min/` (originals untouched). During dev, a Vite plugin watches `asset/original/` and optimizes on `add`/`change` events, so dropping or editing an image updates the dev server hands-free. The dev watcher does NOT handle deletions: stale min files from deleted originals are pruned at push time instead, keeping the watcher trivial. Push runs a full reconcile before uploading: re-optimize outdated, prune orphaned min files. Keeping originals untouched preserves quality and lets us re-optimize later (AVIF, new sizes).

4. **Layout mirrors the bucket, one prefix per version.**
   - local: `asset/original/<name>.<ext>` ↔ bucket `original/`
   - local: `asset/min/<name>.<ext>` ↔ bucket `min/`
   - bucket only: `manifest.json` at root — push-generated list of originals, so pull can discover files without S3 listing permissions; NOT committed (push output, pull fetches the latest). Filename is identical in both prefixes; code always references `/min/`. Push and pull become straight 1:1 mirrors. A stray file at `asset/` root is ignored with a warning. Cost is storage only (~$0.015/GB-mo, negligible).

5. **Filenames are normalized in place.** `asset:optimize` renames originals in `asset/original/` to their normalized name (lowercase, ASCII, kebab-case: `My Photo (2).png` → `my-photo-2.png`) before converting, so local names always match the bucket. A rename that would clobber an existing file warns and skips that file instead. Normalization is for URLs and cross-OS safety, applied consistently by all steps (push and pull keys are normalized too).

6. **No content hashing in filenames.** Hashed names are for machine-generated build output (Vite already hashes JS/CSS). These assets are hand-referenced in code; stable names mean an image edit requires no code change.

7. **No automatic cache purge.** We rely on Cloudflare's default edge TTL; edits may take some time to appear. Add a purge step later only if stale images become a real problem.

8. **Pull uses plain HTTP, no credentials.** Pull downloads originals from `asset.plump.id/original/` (discovered via the push-uploaded `manifest.json`) and never needs S3 API access — so only push requires secrets. Pull requests carry a cache-busting query parameter, because a URL that 404'd once can be negatively cached at the edge. Because originals are not committed, pull is how a fresh clone (or a lost laptop) recovers the full set. Pull never writes optimized files locally.

## Dev experience

- `npm run dev` runs an initial incremental optimize, then a Vite plugin serves `asset/min/` at `/min/`, watching `asset/original/` for added/changed files to re-optimize hands-free (deletions are reconciled at push, not dev).
- `VITE_ASSET_URL` is the only environment difference and already includes the `min/` prefix. It lives in committed `.env.development` (local dev server) and `.env.production` (`https://asset.plump.id/min`) — no secrets, no in-code fallbacks. Components reference `${VITE_ASSET_URL}/<name>` only.
- Only `asset:push` needs credentials; `asset:pull` does not.

## npm scripts

| Script | Purpose |
| --- | --- |
| `npm run asset:pull` | Download originals from `original/` → `asset/original/` (HTTP, no creds) |
| `npm run asset:optimize` | Convert missing originals → WebP into `asset/min/` |
| `npm run asset:push` | Reconcile (re-optimize outdated, prune orphaned min), then upload originals + min + manifest |

## Credentials

- Existing `.env` values: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_ACCESS_KEY_ID`, `CLOUDFLARE_SECRET_ACCESS_KEY` (the R2 S3 API keys). No new variables; `.env` stays gitignored.
- Secrets are shared out-of-band (e.g. 1Password / message), never committed. Accepted trade-off: every push-capable user holds write access to the bucket.
