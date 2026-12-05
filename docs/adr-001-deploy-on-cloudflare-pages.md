# ADR 001: Deploy the website to Cloudflare Pages

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The website is a Vite-built static site. The site should deploy automatically
when the production branch is updated, while allowing an individual push to
skip deployment when needed. Product photos should be served separately from
the website repository.

## Decision

Use Cloudflare Pages with Git integration to host the website. Cloudflare
Pages builds and deploys the site when changes are pushed to the production
branch. A commit message prefixed with `[CI Skip]` skips that Pages deployment
while still pushing the commit to GitHub.

| Cloudflare technology | Decision |
| --- | --- |
| Pages | Host the Vite site; connect the GitHub repository and build `dist/` on production-branch pushes. |
| R2 | Store public product photos and other binary assets outside Git. |
| Custom domain and DNS | Serve the site on `plump.id` and assets from a dedicated subdomain such as `assets.plump.id`; manage DNS through Cloudflare. |
| Cache Rules | Cache R2 assets through the custom domain. Use a short cache lifetime or purge the logo URL when replacing an asset at the same URL. |
| Email Routing | Not selected. Decide separately whether the site needs forwarding or a full mailbox provider. |

Do not add binary assets to Git. Store public product photos and other binary
assets in R2. Uploading local assets to R2 is separate from deploying the
Pages build; automating both in one local command can be added when the local
asset-folder workflow is established.

The infrastructure-as-code tool for Cloudflare resources is being explored
separately in ADR 002.

## Consequences

- A normal push to the production branch deploys the site through Cloudflare
  Pages.
- A `[CI Skip]` commit-message prefix skips that commit's Pages deployment.
- Skipped changes remain in Git and will be included in a later deployment
  triggered by a normal push.
- Product assets are served from R2 rather than bundled into the Pages site.
- R2 asset upload and download remain separate from the Pages Git deployment;
  the asset-sync workflow is not decided here.
- Email setup and infrastructure-as-code for account-level resources remain
  separate decisions.
