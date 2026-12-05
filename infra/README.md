# Cloudflare infrastructure

This Pulumi TypeScript project manages the Cloudflare Pages project, its GitHub
connection and custom domain, and the R2 bucket and custom asset domain.

## Prerequisites

- Install the Pulumi CLI. This project uses local state and does not require
  Pulumi Cloud.
- Authorize Cloudflare Pages to access the `bentinata/plump.id` GitHub
  repository.
- Create a Cloudflare API token with the permissions required for Pages, DNS,
  and R2. Keep the token out of Git.

## Configure

From this directory, create a stack using passphrase encryption. Pulumi will
prompt you to enter and confirm a strong passphrase; keep it safe, as it is
needed to decrypt stack secrets later.

```sh
pulumi stack init dev --secrets-provider passphrase
pulumi config set cloudflare:accountId <account-id>
```

The Cloudflare provider reads `CLOUDFLARE_API_TOKEN` from the environment, so
the token does not need to be stored in Pulumi stack configuration. Keep it in
the root `.env` file, which is ignored by Git. Local stack state is stored under
`~/.pulumi`; protect and back it up separately.

Optional project settings can be overridden with `pulumi config set`, for
example `domain`, `assetsDomain`, `pagesProjectName`, and `assetBucketName`.

## Preview before applying

Install dependencies, type-check, and preview the infrastructure:

```sh
npm install
npm run check
set -a
. ../.env
set +a
pulumi preview
unset CLOUDFLARE_API_TOKEN
```

Review the preview before running `pulumi up`. If the Pages project, R2 bucket,
or other managed resources already exist, import them before applying rather
than attempting to recreate them.

The local stack uses passphrase encryption. Pulumi will prompt for the stack
passphrase when needed; set `PULUMI_CONFIG_PASSPHRASE` in your shell environment
if you want to avoid repeated prompts.

R2 object upload/download is separate from this infrastructure project. Cache
Rules are also deferred until the existing zone ruleset has been inspected, to
avoid replacing rules that may already be in use.
