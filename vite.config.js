import os from "node:os";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { assetPlugin } from "./script/vite-plugin-asset.ts";

const localHostname = os.hostname().replace(/\.local$/i, "").toLowerCase();

export default defineConfig({
  root: "src",
  envDir: "..", // env files (.env.development, .env.production) live at the repo root
  plugins: [react(), assetPlugin()],
  server: {
    host: "0.0.0.0",
    allowedHosts: [localHostname, `${localHostname}.local`],
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
