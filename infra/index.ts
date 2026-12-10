import * as pulumi from "@pulumi/pulumi";
import * as cloudflare from "@pulumi/cloudflare";

const config = new pulumi.Config();
const cloudflareConfig = new pulumi.Config("cloudflare");

const accountId = cloudflareConfig.require("accountId");
const cloudflareProvider = new cloudflare.Provider("cloudflare", {});

const domain = config.get("domain") ?? "plump.id";
const zoneId = config.require("zoneId");
const assetDomainHostname = config.get("assetDomain") ?? `asset.${domain}`;
const projectName = config.get("pagesProjectName") ?? "plump-id";
const productionBranch = config.get("productionBranch") ?? "main";
const githubOwner = config.get("githubOwner") ?? "bentinata";
const githubRepository = config.get("githubRepository") ?? "plump.id";
const bucketName = config.get("assetBucketName") ?? "plump-id-asset";

const zone = new cloudflare.Zone(
  "zone",
  {
    account: { id: accountId },
    name: domain,
    paused: false,
    type: "full",
  },
  {
    provider: cloudflareProvider,
    import: zoneId,
    protect: true,
  },
);

const pagesProject = new cloudflare.PagesProject(
  "pages",
  {
    accountId,
    name: projectName,
    productionBranch,
    buildConfig: {
      buildCaching: true,
      buildCommand: "npm run build",
      destinationDir: "dist",
      rootDir: "/",
    },
    source: {
      type: "github",
      config: {
        owner: githubOwner,
        repoName: githubRepository,
        productionBranch,
        productionDeploymentsEnabled: true,
        previewDeploymentSetting: "all",
        prCommentsEnabled: true,
      },
    },
    // VITE_ASSET_URL is baked into the client bundle at build time; see
    // docs/adr-002-asset-pipeline.md (single .env is local-only, so the
    // production value lives here).
    deploymentConfigs: {
      production: {
        envVars: {
          VITE_ASSET_URL: { type: "plain_text", value: `https://${assetDomainHostname}/min` },
        },
      },
      preview: {
        envVars: {
          VITE_ASSET_URL: { type: "plain_text", value: `https://${assetDomainHostname}/min` },
        },
      },
    },
  },
  { provider: cloudflareProvider },
);

const pagesDomain = new cloudflare.PagesDomain(
  "site-domain",
  {
    accountId,
    projectName: pagesProject.name,
    name: domain,
  },
  { provider: cloudflareProvider },
);

const siteDnsRecord = new cloudflare.DnsRecord(
  "site-apex-record",
  {
    zoneId: zone.id,
    name: domain,
    type: "CNAME",
    content: pagesProject.subdomain,
    ttl: 1,
    proxied: true,
  },
  {
    provider: cloudflareProvider,
    dependsOn: [pagesDomain],
  },
);

const assetBucket = new cloudflare.R2Bucket(
  "asset-bucket",
  {
    accountId,
    name: bucketName,
    storageClass: "Standard",
  },
  { provider: cloudflareProvider },
);

const assetDomain = new cloudflare.R2CustomDomain(
  "asset-domain",
  {
    accountId,
    bucketName: assetBucket.name,
    domain: assetDomainHostname,
    enabled: true,
    zoneId: zone.id,
  },
  { provider: cloudflareProvider },
);

export const pagesProjectName = pagesProject.name;
export const siteDomain = pagesDomain.name;
export const assetBucketName = assetBucket.name;
export const assetDomainName = assetDomain.domain;
