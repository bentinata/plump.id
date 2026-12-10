// Incremental asset optimization. See docs/adr-002-asset-pipeline.md
// decisions 3 and 5.
//
// - Originals in asset/original/ are RENAMED IN PLACE to their normalized
//   name (lowercase, kebab-case) before conversion, so local names always
//   match the bucket.
// - Conversion: png/jpg/webp/avif -> WebP in asset/min/, only when the
//   min file is missing or outdated (mtime comparison).
// - Collisions (two files normalizing to the same name) warn and skip.
//
// Used by the CLI (npm run asset:optimize), the Vite dev plugin, and push.

import { readdir, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  ORIGINAL_DIR,
  MIN_DIR,
  assertDirs,
  convertOriginal,
  normalizeName,
  warnStrays,
} from "./asset.ts";

const QUALITY_NOTE = "quality 82";

// Rename an original to its normalized name in place. Returns the name to
// use afterwards, or null when the file must be skipped (collision with an
// existing differently-named file).
async function canonicalize(file, log) {
  const normalized = normalizeName(file);
  if (normalized === file) return file;
  const target = path.join(ORIGINAL_DIR, normalized);
  if (await stat(target).then(() => true, () => false)) {
    log(`warning: "${file}" normalizes to "${normalized}", which already exists; skipping "${file}"`);
    return null;
  }
  await rename(path.join(ORIGINAL_DIR, file), target);
  log(`renamed ${file} -> ${normalized}`);
  return normalized;
}

// Optimize a single original (used by the dev watcher). `file` is relative
// to asset/original/. Returns the min name written, or null when skipped.
export async function optimizeOne(file, { log = console.log } = {}) {
  await assertDirs();
  const canonical = await canonicalize(file, log);
  if (!canonical) return null;

  const min = canonical.replace(/\.[^.]+$/, "") + ".webp";
  const minPath = path.join(MIN_DIR, min);
  const src = await stat(path.join(ORIGINAL_DIR, canonical));
  const dst = await stat(minPath).catch(() => null);
  if (dst && dst.mtimeMs >= src.mtimeMs) return null; // up to date

  await writeFile(minPath, await convertOriginal(canonical));
  log(`${canonical} -> min/${min} (${QUALITY_NOTE})`);
  return min;
}

// Full pass over every original: canonicalize names, then convert what is
// missing or outdated. `force` re-encodes everything (e.g. after changing
// optimization settings).
export async function optimizeAll({ log = console.log, force = false } = {}) {
  await assertDirs();
  await warnStrays(log);

  let originals = await readdir(ORIGINAL_DIR);
  const convertible = originals.filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f));
  if (convertible.length === 0) {
    log(`no images in ${ORIGINAL_DIR}/; nothing to optimize`);
    return { converted: 0, skipped: 0, renamed: 0 };
  }

  let renamed = 0;
  let converted = 0;
  let skipped = 0;
  for (const file of convertible) {
    const canonical = await canonicalize(file, log);
    if (!canonical) {
      skipped++;
      continue;
    }
    if (canonical !== file) renamed++;

    const min = canonical.replace(/\.[^.]+$/, "") + ".webp";
    const minPath = path.join(MIN_DIR, min);
    if (!force) {
      const src = await stat(path.join(ORIGINAL_DIR, canonical));
      const dst = await stat(minPath).catch(() => null);
      if (dst && dst.mtimeMs >= src.mtimeMs) {
        skipped++; // up to date
        continue;
      }
    }
    await writeFile(minPath, await convertOriginal(canonical));
    log(`${canonical} -> min/${min}`);
    converted++;
  }

  log(`optimized ${converted}, renamed ${renamed}, skipped ${skipped} in ${MIN_DIR}/`);
  return { converted, skipped, renamed };
}

const invokedDirectly = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (invokedDirectly) {
  await optimizeAll();
}
