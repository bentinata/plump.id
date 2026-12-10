// Shared asset pipeline helpers: naming, optimization, R2 client.
// See docs/adr-002-asset-pipeline.md for the decisions behind this.

import { readdir, readFile, stat, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { S3Client } from "@aws-sdk/client-s3";

export const ASSET_DIR = "asset";
export const ORIGINAL_DIR = path.join(ASSET_DIR, "original");
export const MIN_DIR = path.join(ASSET_DIR, "min");
export const BUCKET = process.env.R2_BUCKET ?? "plump-id-asset";
export const PUBLIC_BASE = process.env.ASSET_PUBLIC_BASE ?? "https://asset.plump.id";
export const CONVERTIBLE = /\.(png|jpe?g|webp|avif)$/i;
const QUALITY = 82;

// "My Photo Ünïcode (v2).jpg" -> "my-photo-unicode-v2.jpg"
export function normalizeName(name) {
  const ext = path.extname(name).toLowerCase();
  const base = name.slice(0, name.length - ext.length);
  return (
    base
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "") // strip accents
      .replace(/[^a-z0-9]+/g, "-") // separators -> hyphen
      .replace(/-{2,}/g, "-")
      .replace(/^-+|-+$/g, "") + ext
  );
}

// Name a converted file gets under min/ (always webp).
export function minName(name) {
  return normalizeName(name).replace(CONVERTIBLE, ".webp");
}

// Map one original filename to its optimized webp content.
export async function convertOriginal(file) {
  const input = await readFile(path.join(ORIGINAL_DIR, file));
  const output = await sharp(input).webp({ quality: QUALITY }).toBuffer();
  return output;
}

export function assertDirs() {
  return Promise.all([mkdir(ORIGINAL_DIR, { recursive: true }), mkdir(MIN_DIR, { recursive: true })]);
}

export async function listOriginals() {
  return (await readdir(ORIGINAL_DIR)).filter((f) => CONVERTIBLE.test(f));
}

export async function listMin() {
  return (await readdir(MIN_DIR)).filter((f) => f.endsWith(".webp"));
}

// Warn about files sitting at asset/ root, where they are ignored.
export async function warnStrays(log = console.warn) {
  const entries = await readdir(ASSET_DIR);
  const strays = [];
  for (const e of entries) {
    if (e.startsWith(".") || e === "original" || e === "min") continue;
    if (!(await stat(path.join(ASSET_DIR, e))).isFile()) continue;
    strays.push(e);
  }
  for (const s of strays) log(`warning: "${s}" sits at ${ASSET_DIR}/ root and is ignored; move it to ${ORIGINAL_DIR}/`);
  return strays;
}

// Detect originals that normalize to the same min/ name.
export function findCollisions(originals) {
  const byMin = new Map();
  const collisions = new Map();
  for (const file of originals) {
    const min = minName(file);
    if (byMin.has(min)) {
      const group = collisions.get(min) ?? [byMin.get(min)];
      group.push(file);
      collisions.set(min, group);
    } else {
      byMin.set(min, file);
    }
  }
  return collisions;
}

// S3 client for R2 using the Cloudflare S3 API keys from the environment.
export function r2() {
  const { CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_ACCESS_KEY_ID: key, CLOUDFLARE_SECRET_ACCESS_KEY: secret } =
    process.env;
  if (!accountId || !key || !secret) {
    throw new Error(
      "R2 credentials missing: set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_ACCESS_KEY_ID and CLOUDFLARE_SECRET_ACCESS_KEY in .env (only asset:push needs them)",
    );
  }
  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: key, secretAccessKey: secret },
  });
  return { client, bucket: BUCKET };
}
