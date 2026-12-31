import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 4173);

// Tests the built app in the Workers runtime. `pnpm test:e2e` builds it first.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  webServer: {
    command: `pnpm preview --port ${port} --strictPort`,
    port,
    reuseExistingServer: false,
  },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
});
