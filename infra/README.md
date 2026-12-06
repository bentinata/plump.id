# Cloudflare infrastructure

See [ADR 001 - Cloudflare with Pulumi](/docs/adr-001-cloudflare-with-pulumi.md) for the architectural decision.

This Pulumi TypeScript project manages Cloudflare Pages, the `plump.id` DNS zone, and an R2 bucket served at `assets.plump.id`. Domain registration and Cloudflare-managed DNS records remain outside Pulumi.

## Requirements

- A way to load `.env`, for example `zenv`
- `pulumi` CLI
- `CLOUDFLARE_API_TOKEN` in the root `.env`
- GitHub authorization for `bentinata/plump.id`

## Setup

From `infra/`, initialize the local stack and configure its identifiers:

```sh
pulumi stack init dev --secrets-provider passphrase
pulumi config set cloudflare:accountId <account-id>
pulumi config set zoneId <existing-zone-id>
```

Local state is stored under `~/.pulumi`.

## Preview and apply

```sh
npm install
npm run check
zenv -f ../.env -- pulumi preview
```

Review the preview and import existing resources rather than recreating them. Run `pulumi up` only after confirming the planned changes.

R2 object uploads and downloads are separate from this project. Cache Rules remain deferred until the existing zone ruleset has been reviewed.
