# ADR 001: Deploy to Cloudflare Pages and manage infrastructure as code

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The website is a Vite-built static site. The site should deploy automatically
when the production branch is updated, while allowing an individual push to
skip deployment when needed. Product photos should be served separately from
the website repository. Cloudflare resources should be managed as code in
`infra/`.

## Decision

Use Cloudflare Pages with Git integration to host the website. Cloudflare
Pages builds and deploys the site when changes are pushed to the production
branch. A commit message prefixed with `[CI Skip]` skips that Pages deployment
while still pushing the commit to GitHub.

Use Pulumi with TypeScript in `infra/` to manage the Cloudflare resources
listed below.

Store Pulumi state in the local filesystem rather than Pulumi Cloud. Encrypt
stack secrets with Pulumi's passphrase secrets provider; keep the passphrase
secure and back up local state separately. Supply the Cloudflare API token
through the local environment rather than saving it in Pulumi stack config.

| Cloudflare technology | Decision |
| --- | --- |
| Pages | Host the Vite site; connect the GitHub repository and build `dist/` on production-branch pushes. |
| R2 | Store public product photos and other binary assets outside Git. |
| Custom domain and DNS | Serve the site only on the apex `plump.id`, with assets from a dedicated subdomain such as `assets.plump.id`; do not configure a `www` alias. Import the existing Cloudflare DNS zone into Pulumi. Manage editable DNS records explicitly after inspection; leave Cloudflare-managed records out of Pulumi. Do not change domain registration or registrar. |
| Cache Rules | Cache R2 assets through the custom domain. Use a short cache lifetime or purge the logo URL when replacing an asset at the same URL. |
| Email Routing | Not selected. Decide separately whether the site needs forwarding or a full mailbox provider. |

Do not add binary assets to Git. Store public product photos and other binary
assets in R2. Uploading and downloading the actual image files is separate
from managing the bucket configuration and needs a separate tool or script.

Pulumi will manage the Pages project and Git source/build configuration, the
imported Cloudflare DNS zone and explicitly managed editable DNS records, R2
bucket and custom domain, and Cache Rules. Cloudflare-managed DNS records,
including Email Routing records, remain managed by Cloudflare. Domain
registration remains outside Pulumi.
Cloudflare's GitHub authorization may require a one-time manual step.
Email Routing is excluded until that service is selected.

## Consequences

- A normal push to the production branch deploys the site through Cloudflare
  Pages.
- The website's custom domain is the apex `plump.id`; the existing `www`
  alias is removed and is not managed by Pulumi.
- A `[CI Skip]` commit-message prefix skips that commit's Pages deployment.
- Skipped changes remain in Git and will be included in a later deployment
  triggered by a normal push.
- Product assets are served from R2 rather than bundled into the Pages site.
- R2 asset upload and download remain separate from the Pages Git deployment;
  the asset-sync workflow is not decided here.
- Pulumi TypeScript code is kept under `infra/`; credentials and state secrets
  are kept out of Git.
- Pulumi state remains on the local machine, so it is not shared or backed up
  automatically. The passphrase is required to decrypt stack secrets.
- Email setup remains a separate decision.
