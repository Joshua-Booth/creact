import { defineConfig } from "vitest/config";

import { COVERAGE_EXCLUDE } from "./config/coverage-exclude";

export default defineConfig({
  test: {
    projects: ["./config/vitest.config.ts", "./.storybook/vitest.config.ts"],
    coverage: {
      provider: "istanbul",
      reportsDirectory: "coverage/vitest",
      include: ["src/**/*.{ts,tsx}"],
      exclude: COVERAGE_EXCLUDE,
      reporter: ["text", "json", "html", "lcov", "clover"],
      // Set just under today's numbers, so new code can't lower them.
      thresholds: {
        statements: 95,
        branches: 89,
        functions: 94,
        lines: 96,
      },
    },
  },
});
