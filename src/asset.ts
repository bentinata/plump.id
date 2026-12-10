// URL for an optimized asset. VITE_ASSET_URL includes the min/ prefix
// (see docs/adr-002-asset-pipeline.md decisions 1 and 4) and is set per
// environment in .env.development / .env.production.

const base = import.meta.env.VITE_ASSET_URL;

if (!base) {
  throw new Error("VITE_ASSET_URL is not set; add it to .env");
}

export function assetUrl(name: string) {
  return `${base}/${name}`;
}
