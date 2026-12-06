# ADR 001: Cloudflare with Pulumi

- **Status:** Accepted
- **Date:** 2026-12-05

## Decision

- Host the Vite site on Cloudflare Pages, connected to GitHub. Pushes to `main`
  deploy; a `[CI Skip]` commit prefix skips that deployment.
- Manage Cloudflare infrastructure with Pulumi TypeScript in `infra/`. Keep
  state local, encrypt stack secrets with a passphrase, and provide the API
  token through the environment.
- Serve the site at `plump.id`. Store public product images in R2 at
  `assets.plump.id`; do not commit binary assets.
- Import the existing DNS zone and manage editable records through Pulumi.
  Leave Cloudflare-managed records and domain registration outside Pulumi.
- Cache R2 assets with a Cache Rule. Email routing remains undecided.

## Consequences

- R2 object upload and download remain separate from Pulumi.
- Back up local Pulumi state and keep its passphrase secure.
- Cloudflare's GitHub connection may require dashboard authorization.
