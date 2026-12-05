# Plan: Cloudflare infrastructure in Pulumi

## Goal

Manage the website's Cloudflare setup from the TypeScript Pulumi project in
`infra/`, while keeping product image files out of Git.

## Scope

- Create or import the Cloudflare Pages project and configure its GitHub source,
  production branch, and Vite build output.
- Configure the site's Pages custom domain and R2 asset custom domain; review
  DNS behavior in the preview before applying.
- Keep the website apex-only at `plump.id`; remove the existing `www` CNAME
  alias and do not add `www` as a Pages custom domain.
- Import the existing Cloudflare DNS zone into Pulumi without changing the
  registrar or domain registration.
- Import editable DNS records only after inspection; leave Cloudflare-managed
  records (including Email Routing records) out of Pulumi.
- Create the R2 bucket and connect its asset subdomain.
- Add a Cache Rule for public R2 assets after inspecting existing zone rules
  and confirming a safe, non-destructive ruleset change.
- Keep email routing and R2 object upload/download workflows out of scope until
  those requirements are decided.

## Steps

1. Create the Pulumi TypeScript project in `infra/` and use local state with
   passphrase-encrypted stack secrets.
2. Check the Cloudflare account for the existing zone, Pages project, bucket,
   DNS records, and rules before managing them; import existing resources rather
   than replacing them. Leave service-managed records out of Pulumi and do not
   alter domain registration or registrar.
3. Define the agreed Cloudflare resources in Pulumi code.
4. Review the Pulumi preview and resolve any unexpected changes before
   applying them.
5. Document the separate workflow for uploading and downloading R2 objects.

## Prerequisites and safety

- Cloudflare account ID and a scoped API token must be provided outside Git.
- GitHub must be authorized for Cloudflare Pages; this may require a manual
  authorization step.
- Do not run `pulumi up` until the preview has been reviewed and the user
  confirms applying infrastructure changes.
