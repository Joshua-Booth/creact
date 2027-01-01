import fsd from "@feature-sliced/steiger-plugin";
import { defineConfig } from "steiger";

export default defineConfig([
  ...fsd.configs.recommended,
  {
    files: ["./src/app/**", "./src/shared/assets/**"],
    rules: {
      "fsd/segments-by-purpose": "off",
    },
  },
]);
