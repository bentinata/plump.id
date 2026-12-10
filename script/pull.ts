// Pull original assets from the bucket into asset/original/.
// Uses plain HTTP against the public asset domain plus the push-uploaded
// manifest.json, so it never needs credentials. See ADR-002 decision 8.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ORIGINAL_DIR, PUBLIC_BASE } from "./asset.ts";

const invokedDirectly = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (invokedDirectly) {
  const log = console.log;
  await mkdir(ORIGINAL_DIR, { recursive: true });

  const manifestRes = await fetch(`${PUBLIC_BASE}/manifest.json`);
  if (!manifestRes.ok) {
    throw new Error(`cannot fetch manifest from ${PUBLIC_BASE}/manifest.json (HTTP ${manifestRes.status}); has anyone run asset:push yet?`);
  }
  const manifest = await manifestRes.json();
  const originals = manifest.originals ?? [];
  log(`==> pulling ${originals.length} original(s) from ${PUBLIC_BASE}/original/`);

  let pulled = 0;
  for (const name of originals) {
    // Cache-bust: a URL that 404'd once can be negatively cached at the
    // edge for a long TTL; a fresh query string always reaches R2.
    const res = await fetch(`${PUBLIC_BASE}/original/${encodeURIComponent(name)}?pull=${Date.now()}`);
    if (!res.ok) {
      log(`warning: ${name} failed (HTTP ${res.status}); skipping`);
      continue;
    }
    await writeFile(path.join(ORIGINAL_DIR, name), Buffer.from(await res.arrayBuffer()));
    log(`${name}`);
    pulled++;
  }

  log(`==> done: ${pulled} file(s) in ${ORIGINAL_DIR}/`);
}
