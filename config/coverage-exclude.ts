import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");

/** Files left out of every coverage report: Vitest, Playwright and the merged one. */
export const COVERAGE_EXCLUDE = [
  "src/**/*.stories.tsx",
  "src/**/*.test.{ts,tsx}",
  "src/**/*.d.ts",
  // Server-only (Node APIs, not executable in browser/jsdom)
  "src/app/entry.server.tsx",
  "src/app/sessions.server.ts",
  // Route component wrappers (thin; tested via E2E); loader-only .ts routes stay measured
  "src/app/routes/*.tsx",
  "src/app/routes/action.set-theme.ts",
  // Translation resources (static data)
  "src/shared/i18n/locales/**",
  // Framework bootstrap (not unit-testable)
  "src/app/entry.client.tsx",
  // Provider wrappers (thin config, covered transitively)
  "src/app/providers/**",
  // Server middleware (thin config wrapper)
  "src/app/middleware/**",
  // PostHog SDK wrappers (1:1 pass-through, no branching logic)
  "src/shared/lib/analytics/**",
  "src/shared/lib/feature-flags/**",
  // Storybook-only decorator (not runtime code)
  "src/shared/ui/direction/**",
  // Barrel re-export files (no runtime logic)
  "src/**/index.ts",
  // Pure type definitions (no runtime code)
  "src/**/types.ts",
  // Route config (build-time only)
  "src/app/routes.ts",
  // Static asset re-exports
  "src/shared/assets/**",
];

/**
 * Whether a source file counts toward coverage.
 * @param sourcePath - Absolute or repo-relative path, as a coverage tool reports it
 * @returns True for a file under src that no pattern excludes
 */
export function isCoverageSource(sourcePath: string) {
  if (sourcePath.includes("node_modules")) return false;

  // Drop query suffixes, such as the `route-chunk=main` React Router adds to
  // route modules in E2E source maps, so the patterns see the file name.
  const cut = sourcePath.search(/\?|route-chunk=/);
  const file = cut === -1 ? sourcePath : sourcePath.slice(0, cut);

  const relative = path.isAbsolute(file)
    ? path.relative(rootDir, file)
    : file.replace(/^.*?(?=src\/)/, "");

  return (
    relative.startsWith("src/") &&
    !COVERAGE_EXCLUDE.some((pattern) => path.matchesGlob(relative, pattern))
  );
}
