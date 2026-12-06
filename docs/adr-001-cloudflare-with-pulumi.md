# ADR 001: Cloudflare with Pulumi

- **Status:** Accepted
- **Date:** 2026-12-05

## Decision

Use Pulumi TypeScript in `infra/` to manage Cloudflare infrastructure. Keep state
local, encrypt stack secrets with a passphrase, and provide the API token
through the environment.

| Cloudflare technology | Use |
| --- | --- |
| Pages | Host the Vite site with GitHub integration; pushes to `main` deploy, while `[CI Skip]` skips a deployment. |
| R2 | Store public product images at `assets.plump.id`; keep binary assets out of Git. |
| Custom domain and DNS | Serve the site at `plump.id`; import the existing zone and manage editable records. Do not manage domain registration. |
| Cache Rules | Cache public R2 assets. |
| Email Routing | Undecided. |

## Consequences

- R2 object upload and download remain separate from Pulumi.
- Back up local Pulumi state and keep its passphrase secure.
- Cloudflare's GitHub connection may require dashboard authorization.
