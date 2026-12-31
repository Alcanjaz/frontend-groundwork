import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "frontend-groundwork",
    entrypoint: "@tanstack/react-start/server-entry",
    compatibilityDate: "2026-12-17",
    observability: { enabled: true },
  },
});
