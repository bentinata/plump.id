import * as pulumi from "@pulumi/pulumi";
import * as cloudflare from "@pulumi/cloudflare";

const config = new pulumi.Config();
const cloudflareConfig = new pulumi.Config("cloudflare");

const accountId = cloudflareConfig.require("accountId");
const cloudflareProvider = new cloudflare.Provider("cloudflare", {});

const domain = config.get("domain") ?? "plump.id";
const zoneId = config.require("zoneId");
const wwwRecordId = config.require("wwwRecordId");
const assetsDomain = config.get("assetsDomain") ?? `assets.${domain}`;
const projectName = config.get("pagesProjectName") ?? "plump-id";
const productionBranch = config.get("productionBranch") ?? "main";
const githubOwner = config.get("githubOwner") ?? "bentinata";
const githubRepository = config.get("githubRepository") ?? "plump.id";
const bucketName = config.get("assetBucketName") ?? "plump-id-assets";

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

const wwwRecord = new cloudflare.DnsRecord(
  "www-record",
  {
    zoneId: zone.id,
    name: `www.${domain}`,
    type: "CNAME",
    content: domain,
    ttl: 1,
    proxied: true,
  },
  {
    provider: cloudflareProvider,
    import: `${zoneId}/${wwwRecordId}`,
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
    domain: assetsDomain,
    enabled: true,
    zoneId: zone.id,
  },
  { provider: cloudflareProvider },
);

export const pagesProjectName = pagesProject.name;
export const siteDomain = pagesDomain.name;
export const assetBucketName = assetBucket.name;
export const assetDomainName = assetDomain.domain;
