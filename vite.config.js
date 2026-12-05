import os from "node:os";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const localHostname = os.hostname().replace(/\.local$/i, "").toLowerCase();

export default defineConfig({
  root: "src",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    allowedHosts: [localHostname, `${localHostname}.local`],
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
