// Push assets to the R2 bucket. Runs the incremental optimize first,
// reconciles min/ (prunes files whose original is gone), then uploads:
//   asset/original/<name>.<ext> -> r2://<bucket>/original/<name>.<ext>
//   asset/min/<name>.webp       -> r2://<bucket>/min/<name>.webp
//   manifest.json               -> r2://<bucket>/manifest.json
// Never deletes anything from the bucket. See ADR-002.

import { readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import {
  BUCKET,
  MIN_DIR,
  ORIGINAL_DIR,
  assertDirs,
  findCollisions,
  listMin,
  listOriginals,
  minName,
  normalizeName,
  r2,
} from "./asset.ts";
import { optimizeAll } from "./optimize.ts";

const CONTENT_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

async function pruneOrphanedMin(log) {
  const originals = new Set((await listOriginals()).map(minName));
  let pruned = 0;
  for (const min of await listMin()) {
    if (!originals.has(min)) {
      await unlink(path.join(MIN_DIR, min));
      log(`pruned orphaned min/${min}`);
      pruned++;
    }
  }
  return pruned;
}

async function uploadOriginals(client, bucket, originals, log) {
  let uploaded = 0;
  for (const file of originals) {
    const key = normalizeName(file);
    const body = await readFile(path.join(ORIGINAL_DIR, file));
    if (key !== file) log(`normalizing: ${file} -> ${key}`);
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `original/${key}`,
        Body: body,
        ContentType: CONTENT_TYPES[path.extname(file).toLowerCase()],
      }),
    );
    uploaded++;
  }
  return uploaded;
}

async function uploadMin(client, bucket) {
  let uploaded = 0;
  for (const file of await listMin()) {
    const body = await readFile(path.join(MIN_DIR, file));
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `min/${file}`,
        Body: body,
        ContentType: "image/webp",
      }),
    );
    uploaded++;
  }
  return uploaded;
}

const invokedDirectly = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (invokedDirectly) {
  const log = console.log;
  await assertDirs();
  await optimizeAll({ log });

  const originals = await listOriginals();
  const collisions = findCollisions(originals);
  const pushable = originals.filter((f) => !collisions.has(minName(f)));
  const pruned = await pruneOrphanedMin(log);

  const { client, bucket } = r2();

  log(`==> uploading ${pushable.length} original(s) to ${bucket}/original/`);
  const uploadedOriginals = await uploadOriginals(client, bucket, pushable, log);

  log(`==> uploading ${(await listMin()).length} optimized file(s) to ${bucket}/min/`);
  const uploadedMin = await uploadMin(client, bucket);

  const manifest = {
    generatedAt: new Date().toISOString(),
    originals: pushable.map(normalizeName).sort(),
  };
  await writeFile("manifest.json.tmp", JSON.stringify(manifest, null, 2) + "\n");
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: "manifest.json",
      Body: await readFile("manifest.json.tmp"),
      ContentType: "application/json",
    }),
  );
  await unlink("manifest.json.tmp");

  log(`==> done: ${uploadedOriginals} original(s), ${uploadedMin} optimized, ${pruned} pruned`);
  log(`    originals are canonical in the bucket; site serves https://asset.plump.id/min/`);
}
