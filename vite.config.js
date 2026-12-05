import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: "src",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    allowedHosts: ["serene.local"],
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
