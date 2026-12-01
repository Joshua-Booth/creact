import { createEnv } from "@t3-oss/env-core";
import * as z from "zod";

// Safe reference to process.env — returns {} on the client where `process` is
// not defined, preventing ReferenceError while still allowing t3-env to skip
// server-var validation in the browser (server schemas are excluded from the
// client-side validation shape automatically).
const serverEnv: Record<string, string | undefined> =
  typeof process === "undefined" ? {} : process.env;

// Typed alias avoids `any` from Vite's catch-all `ImportMetaEnv` index signature.
const clientEnv = import.meta.env as Record<string, string | undefined>;

// emptyStringAsUndefined reads an empty variable as unset, the way .env.example
// leaves them, but only after runtimeEnv is built. The fallbacks below run
// first, so they read through this to agree with it.
const unlessEmpty = (value: string | undefined) =>
  value === "" ? undefined : value;

// Prefer the runtime NODE_ENV over Vite's MODE, so SSR follows the actual
// process environment. MODE is baked into both bundles at build time, so a
// production build started without NODE_ENV still resolves to production.
const nodeEnv = unlessEmpty(serverEnv.NODE_ENV) ?? clientEnv.MODE;

/**
 * Picks the secret that signs session cookies. Development and test fall back
 * to a placeholder, so the app boots without the secret in .env. Anywhere else
 * the secret must be set, because the placeholder is public. That includes a
 * production build run without NODE_ENV.
 * @param secret - The SESSION_SECRET variable, if set
 * @param mode - The resolved NODE_ENV
 * @returns The secret, or undefined so validation fails
 */
export function sessionSecret(
  secret: string | undefined,
  mode: string | undefined
) {
  const isLocal = mode === "development" || mode === "test";

  return secret ?? (isLocal ? "dev-secret-change-in-production" : undefined);
}

export const env = createEnv({
  clientPrefix: "VITE_",

  server: {
    SESSION_SECRET: z.string().trim().min(1),
    SENTRY_DSN: z.string().trim().min(1).optional(),
  },

  client: {
    VITE_API_ROOT_URL: z.url().optional(),
    VITE_PUBLIC_URL: z.url().optional(),
    VITE_PORT: z.coerce.number().default(8080),
    VITE_SENTRY_DSN: z.string().trim().min(1).optional(),
    VITE_POSTHOG_KEY: z.string().trim().min(1).optional(),
    VITE_POSTHOG_HOST: z.url().optional(),
  },

  shared: {
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
  },

  runtimeEnv: {
    SESSION_SECRET: sessionSecret(
      unlessEmpty(serverEnv.SESSION_SECRET),
      nodeEnv
    ),
    SENTRY_DSN: serverEnv.SENTRY_DSN,
    NODE_ENV: nodeEnv,
    VITE_API_ROOT_URL: clientEnv.VITE_API_ROOT_URL,
    VITE_PUBLIC_URL: clientEnv.VITE_PUBLIC_URL,
    VITE_PORT: clientEnv.VITE_PORT,
    VITE_SENTRY_DSN: clientEnv.VITE_SENTRY_DSN,
    VITE_POSTHOG_KEY: clientEnv.VITE_POSTHOG_KEY,
    VITE_POSTHOG_HOST: clientEnv.VITE_POSTHOG_HOST,
  },

  emptyStringAsUndefined: true,

  skipValidation:
    serverEnv.SKIP_ENV_VALIDATION === "1" ||
    // Vite `define` replacement (used by Storybook / test runners)
    clientEnv.SKIP_ENV_VALIDATION === "1",
});
