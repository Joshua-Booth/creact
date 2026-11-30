import storybookMain from "../.storybook/main.ts";
import lintConfig from "../oxlint.config.ts";

/** A registry item that ships files as they are. */
export interface InfraSpec {
  name: string;
  type: string;
  title: string;
  description: string;
  paths: string[];
  packagesReferencedByName?: string[];
  docs?: string;
}

// Oxlint loads its JS plugins, and Storybook its addons, by name rather than
// by import, so read them from the configs.
const lintPlugins = [
  lintConfig.jsPlugins,
  ...lintConfig.overrides.map((override) => override.jsPlugins),
].flatMap((plugins) =>
  (plugins ?? []).map((plugin) =>
    typeof plugin === "string" ? plugin : plugin.specifier
  )
);

const storybookAddons = (storybookMain.addons ?? []).map((addon) =>
  typeof addon === "string" ? addon : addon.name
);

/**
 * creact's tooling and setup items. Paths are relative to the repo root, and
 * a listed file owns only itself, so list any local file it imports too.
 */
export const INFRA_ITEMS: InfraSpec[] = [
  {
    name: "i18n",
    type: "registry:item",
    title: "I18n",
    description:
      "creact's English strings for i18next, in the common, components and validation namespaces, and initI18n() to load them. creact apps have these already.",
    paths: ["src/shared/i18n"],
  },
  {
    name: "storybook-setup",
    type: "registry:item",
    title: "Storybook Setup",
    description:
      "creact Storybook 10 infrastructure: preview with i18n and theme decorators, browser-mode vitest wiring, and MSW addon setup.",
    paths: [".storybook", "config/vite-aliases.ts"],
    packagesReferencedByName: ["storybook", ...storybookAddons],
    docs: "Expects the creact layout (src/app/styles/globals.css, @/* path alias). Run storybook with: storybook dev --config-dir .storybook",
  },
  {
    name: "linting",
    type: "registry:item",
    title: "Linting",
    description:
      "creact Oxlint and Oxfmt config: type-aware TypeScript, React, a11y, sonarjs, unicorn, JSDoc, Tailwind class and design-system checks, plus import sorting.",
    paths: [
      "oxlint.config.ts",
      "oxlint.styling.ts",
      "config/landmines-allow.json",
      ".oxfmtrc.json",
    ],
    packagesReferencedByName: ["oxfmt", "oxlint-tsgolint", ...lintPlugins],
    docs: "Run with: oxlint --max-warnings 0 && oxfmt --check",
  },
  {
    name: "commit-conventions",
    type: "registry:item",
    title: "Commit Conventions",
    description:
      "creact commitlint config: FSD-aware scopes, imperative mood, and atomic-commit rules.",
    paths: ["config/commitlint.config.ts", "config/commitlint-ci.config.ts"],
    packagesReferencedByName: [
      "@commitlint/cli",
      "@commitlint/config-conventional",
      "commitlint-plugin-selective-scope",
      "commitlint-plugin-function-rules",
    ],
    docs: "Wire into husky: commitlint --config config/commitlint.config.ts --edit $1",
  },
  {
    name: "fsd-scaffolding",
    type: "registry:item",
    title: "FSD Scaffolding",
    description:
      "Plop generators for Feature-Sliced Design: scaffold slices and UI components with stories in the creact layout.",
    paths: ["config/plopfile.ts", "config/plop-templates"],
    docs: "Run with: plop --plopfile config/plopfile.ts --dest .",
  },
];
