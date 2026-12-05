# ADR 001: Deploy to Cloudflare Pages and manage infrastructure as code

- **Status:** Cloudflare Pages accepted; Pulumi under evaluation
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

Pulumi is the current IaC candidate for managing Cloudflare resources from
`infra/`, but it is still being evaluated and is not yet an accepted choice.

| Cloudflare technology | Decision |
| --- | --- |
| Pages | Host the Vite site; connect the GitHub repository and build `dist/` on production-branch pushes. |
| R2 | Store public product photos and other binary assets outside Git. |
| Custom domain and DNS | Serve the site on `plump.id` and assets from a dedicated subdomain such as `assets.plump.id`; manage DNS through Cloudflare. |
| Cache Rules | Cache R2 assets through the custom domain. Use a short cache lifetime or purge the logo URL when replacing an asset at the same URL. |
| Email Routing | Not selected. Decide separately whether the site needs forwarding or a full mailbox provider. |

Do not add binary assets to Git. Store public product photos and other binary
assets in R2. Uploading and downloading the actual image files is separate
from managing the bucket configuration and needs a separate tool or script.

Evaluate Pulumi for managing the Pages project and Git source/build
configuration, custom domain and DNS records, R2 bucket and custom domain,
and Cache Rules. Include Email Routing only if that service is selected.
Confirm provider coverage and workflow before adopting Pulumi. Cloudflare's
GitHub authorization and email destination verification may require one-time
manual steps.

## Consequences

- A normal push to the production branch deploys the site through Cloudflare
  Pages.
- A `[CI Skip]` commit-message prefix skips that commit's Pages deployment.
- Skipped changes remain in Git and will be included in a later deployment
  triggered by a normal push.
- Product assets are served from R2 rather than bundled into the Pages site.
- R2 asset upload and download remain separate from the Pages Git deployment;
  the asset-sync workflow is not decided here.
- Pulumi adoption remains an open decision; no infrastructure implementation
  should begin until the evaluation is complete.
- Email setup remains a separate decision.
