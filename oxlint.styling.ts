import type { OxlintConfig } from "oxlint";
import betterTailwindcss from "eslint-plugin-better-tailwindcss";
import designSystem from "outtrue/configs/recommended.json" with { type: "json" };

type Override = NonNullable<OxlintConfig["overrides"]>[number];

type Rules = NonNullable<Override["rules"]>;

// These rules keep call sites from restyling a primitive. The primitives
// themselves are built by styling their parts, and stories style them to show
// them off, so neither follows them. icon-button-label stays on for both.
const restylingRulesOff: Rules = {
  "design-system/layout-only-classname": "off",
  "design-system/no-raw-values": "off",
  "design-system/no-important": "off",
  "design-system/no-reach-in-selectors": "off",
};

export const styling = {
  // Plugin settings aren't supported inside overrides, so they live here.
  settings: {
    "better-tailwindcss": { entryPoint: "src/app/styles/globals.css" },
    "design-system": { primitives: ["src/shared/ui", "@/shared/ui/"] },
  },
  overrides: [
    {
      files: ["**/*.tsx"],
      jsPlugins: ["eslint-plugin-better-tailwindcss"],
      rules: {
        ...betterTailwindcss.configs.recommended.rules,
        "better-tailwindcss/no-conflicting-classes": "error",
        "better-tailwindcss/no-duplicate-classes": "error",
        "better-tailwindcss/no-deprecated-classes": "error",
        "better-tailwindcss/no-unknown-classes": [
          "warn",
          { ignore: ["^cn-", "^toaster$"] },
        ],
        "better-tailwindcss/enforce-consistent-class-order": "off",
        "better-tailwindcss/enforce-consistent-line-wrapping": "off",
        "better-tailwindcss/enforce-canonical-classes": "warn",
        "better-tailwindcss/enforce-shorthand-classes": "warn",
      },
    },
    {
      files: ["**/*.tsx"],
      jsPlugins: designSystem.jsPlugins,
      rules: {
        ...(designSystem.rules as Rules),
        "design-system/known-tokens": [
          "error",
          { theme: ["src/app/styles/globals.css"] },
        ],
        "design-system/one-way-imports": [
          "error",
          {
            layers: [
              "src/shared",
              "src/entities",
              "src/features",
              "src/widgets",
              "src/pages",
              "src/app",
            ],
          },
        ],
      },
    },
    {
      files: ["src/shared/ui/**", "**/*.stories.tsx"],
      rules: restylingRulesOff,
    },
    {
      // Demos are story fixtures, not primitives, so they're named for the
      // case they show.
      files: ["src/shared/ui/**/demo/**"],
      rules: { "design-system/primitive-naming": "off" },
    },
  ],
} satisfies Pick<OxlintConfig, "settings" | "overrides">;
