// Vite dev plugin for the asset pipeline. See ADR-002.
//
// - On server start: runs the incremental optimizer so asset/min/ exists.
// - Serves asset/original/ at /original/ and asset/min/ at /min/ so the
//   browser can load ${VITE_ASSET_URL}/<name> with no bucket access.
// - Watches asset/original/ and re-optimizes on add/change (deletions
//   are reconciled at push time, not dev).

import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { optimizeAll, optimizeOne } from "./optimize.ts";
import { ASSET_DIR, CONVERTIBLE, MIN_DIR, ORIGINAL_DIR } from "./asset.ts";

const CONTENT_TYPES = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function serveDir(dir) {
  return (req, res, next) => {
    const url = new URL(req.url, "http://localhost");
    const name = path.basename(decodeURIComponent(url.pathname));
    const file = path.join(dir, name);
    if (!name || name.startsWith(".") || !existsSync(file) || !statSync(file).isFile()) return next();
    res.setHeader("Content-Type", CONTENT_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream");
    res.setHeader("Cache-Control", "no-store"); // dev only: always fresh
    createReadStream(file).pipe(res);
  };
}

export function assetPlugin() {
  return {
    name: "plump-assets",
    async configureServer(server) {
      await optimizeAll({ log: (m) => console.log(`[assets] ${m}`) });

      const pending = new Set();
      let timer;
      const schedule = (file) => {
        if (!CONVERTIBLE.test(file) || !file.includes(ORIGINAL_DIR)) return;
        pending.add(file);
        clearTimeout(timer);
        timer = setTimeout(async () => {
          for (const f of pending) {
            const rel = path.relative(ORIGINAL_DIR, f);
            await optimizeOne(rel, { log: (m) => console.log(`[assets] ${m}`) });
          }
          pending.clear();
        }, 100);
      };

      server.watcher.add(ORIGINAL_DIR);
      server.watcher.on("add", schedule);
      server.watcher.on("change", schedule);

      server.middlewares.use("/original", serveDir(ORIGINAL_DIR));
      server.middlewares.use("/min", serveDir(MIN_DIR));
    },
  };
}
