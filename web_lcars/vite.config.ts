import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@hermes/bootstrap": path.resolve(__dirname, "../packages/shared-bootstrap"),
      "@hermes/api": path.resolve(__dirname, "../packages/shared-api"),
    },
  },
  build: {
    outDir: "../hermes_cli/web_dist_lcars",
    emptyOutDir: true,
  },
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:9121",
        changeOrigin: true,
      },
    },
  },
});
