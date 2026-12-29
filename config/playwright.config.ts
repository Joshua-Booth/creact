import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

import { isCoverageSource } from "./coverage-exclude";

const rootDir = path.resolve(import.meta.dirname, "..");

// eslint-disable-next-line @typescript-eslint/strict-boolean-expressions -- fallback to default port when env var is unset
const port = Number(process.env.VITE_PORT) || 8080;
const collectCoverage = process.env.COVERAGE === "true";

const coverageReporter = collectCoverage
  ? [
      [
        "monocart-reporter",
        {
          name: "E2E Coverage",
          outputFile: path.join(rootDir, "coverage/e2e/index.html"),
          coverage: {
            entryFilter: (entry: { url: string }) =>
              entry.url.includes("/assets/"),
            sourceFilter: isCoverageSource,
            unpackSourceMap: true,
            excludeDistFile: false,
            reports: [
              ["v8"],
              ["json", { file: "coverage-final.json" }],
              ["raw", { outputDir: "raw" }],
            ],
          },
        },
      ] as const,
    ]
  : [];

export default defineConfig({
  testDir: "../tests/e2e",
  outputDir: "../test-results",
  use: {
    baseURL: `http://localhost:${port}`,
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  reporter: [
    ...(process.env.CI ? [["github"] as const] : []),
    ["html", { outputFolder: "../playwright-report" }],
    ...coverageReporter,
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `vite preview --config config/vite.config.ts --port ${port}`,
    cwd: "..",
    env: { E2E: "true" },
    port,
    reuseExistingServer: true,
  },
});
