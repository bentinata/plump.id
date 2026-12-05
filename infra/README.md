# Cloudflare infrastructure

This Pulumi TypeScript project manages the Cloudflare Pages project, its GitHub
connection and custom domain, and the R2 bucket and custom asset domain.

## Prerequisites

- Install the Pulumi CLI and sign in to Pulumi Cloud.
- Authorize Cloudflare Pages to access the `bentinata/plump.id` GitHub
  repository.
- Create a Cloudflare API token with the permissions required for Pages, DNS,
  and R2. Keep the token out of Git.

## Configure

From this directory, create a stack and set the account ID and API token:

```sh
pulumi stack init dev
pulumi config set cloudflare:accountId <account-id>
pulumi config set --secret cloudflare:apiToken <api-token>
```

Optional project settings can be overridden with `pulumi config set`, for
example `domain`, `assetsDomain`, `pagesProjectName`, and `assetBucketName`.

## Preview before applying

Install dependencies, type-check, and preview the infrastructure:

```sh
npm install
npm run check
pulumi preview
```

Review the preview before running `pulumi up`. If the Pages project, R2 bucket,
or other managed resources already exist, import them before applying rather
than attempting to recreate them.

R2 object upload/download is separate from this infrastructure project. Cache
Rules are also deferred until the existing zone ruleset has been inspected, to
avoid replacing rules that may already be in use.
