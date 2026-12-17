import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "nativium-dev",
    compatibilityDate: "2026-11-20",
    entrypoint: "./src/worker.ts",
    domains: ["nativium.dev"],
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
      runWorkerFirst: ["/check/*"],
    },
  },
});
