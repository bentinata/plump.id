# ADR 001: Deploy the website to Cloudflare Pages

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The website is a Vite-built static site. Code is pushed to GitHub, but waiting
for a hosted build pipeline slows down deployment. Product photos should be
served separately from the website repository.

## Decision

Use Cloudflare Pages Direct Upload to host the website. Build locally with
`npm run build`, then deploy the generated `dist/` directory from the local
machine using Cloudflare's Wrangler CLI. Keep GitHub as the code repository;
`git push` and deployment are separate actions.

The local deploy flow is `npm run build` followed by
`npx wrangler pages deploy dist --project-name=<project-name>`.

| Cloudflare technology | Decision |
| --- | --- |
| Pages | Host and deploy the static website from `dist/`. |
| R2 | Store public product photos and other binary assets outside Git. |
| Custom domain and DNS | Serve the site on `plump.id` and assets from a dedicated subdomain such as `assets.plump.id`; manage DNS through Cloudflare. |
| Cache Rules | Cache R2 assets through the custom domain. Use a short cache lifetime or purge the logo URL when replacing an asset at the same URL. |
| Email Routing | Not selected. Decide separately whether the site needs forwarding or a full mailbox provider. |

Do not add binary assets to Git. Store public product photos and other binary
assets in R2. Uploading local assets to R2 is separate from deploying the
Pages build; automating both in one local command can be added when the local
asset-folder workflow is established.

Use Wrangler for Pages deployment. Do not adopt Terraform or Pulumi as part of
this deployment decision; provisioning DNS, R2, and Cache Rules as
infrastructure-as-code can be decided separately.

## Consequences

- A local deployment avoids waiting for a GitHub-hosted build pipeline.
- The developer must build and deploy from a machine with Wrangler
  authenticated to Cloudflare.
- Pushing code to GitHub does not deploy the site; deployment must be run
  separately from the local machine.
- Product assets are served from R2 rather than bundled into the Pages site.
- Because this is a Direct Upload project, changing to Git integration later
  requires creating a new Pages project.
- Email setup and infrastructure-as-code for account-level resources remain
  separate decisions.
