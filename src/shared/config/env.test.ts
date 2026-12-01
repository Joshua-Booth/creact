import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sessionSecret } from "./env";

const PLACEHOLDER = "dev-secret-change-in-production";

describe("sessionSecret", () => {
  it("returns the secret when it's set", () => {
    expect(sessionSecret("real-secret", "production")).toBe("real-secret");
  });

  it.each(["development", "test"])(
    "falls back to the placeholder in %s",
    (mode) => {
      expect(sessionSecret(undefined, mode)).toBe(PLACEHOLDER);
    }
  );

  it.each(["production", "staging", undefined])(
    "leaves the secret unset when the mode is %s",
    (mode) => {
      expect(sessionSecret(undefined, mode)).toBeUndefined();
    }
  );
});

// env parses its variables once, on import, so each case loads a fresh copy.
async function loadEnv(vars: Record<string, string | undefined>) {
  vi.unstubAllEnvs();

  vi.stubEnv("SKIP_ENV_VALIDATION", "0");

  for (const [name, value] of Object.entries(vars)) vi.stubEnv(name, value);

  vi.resetModules();

  return import("./env");
}

describe("env on import", () => {
  afterAll(() => {
    vi.unstubAllEnvs();

    vi.resetModules();
  });

  describe("in a production build without NODE_ENV", () => {
    let loadError: unknown;
    let loggedErrors: unknown[][] = [];

    beforeAll(async () => {
      const errorLog = vi.spyOn(console, "error");

      try {
        await loadEnv({
          MODE: "production",
          NODE_ENV: undefined,
          SESSION_SECRET: undefined,
        });
      } catch (error) {
        loadError = error;
      }

      // restoreMocks clears the spy before each test, so keep its calls now.
      loggedErrors = [...errorLog.mock.calls];
    });

    it("fails on SESSION_SECRET instead of using the placeholder", () => {
      const issues = loggedErrors.flat().find(Array.isArray) as
        | { path: unknown[] }[]
        | undefined;

      expect(loadError).toBeInstanceOf(Error);
      expect(issues?.map((issue) => issue.path)).toEqual([["SESSION_SECRET"]]);
    });
  });

  // A .env copied from .env.example sets SESSION_SECRET to an empty string.
  describe("in development with an empty SESSION_SECRET", () => {
    let loaded: string | undefined;

    beforeAll(async () => {
      const { env } = await loadEnv({
        NODE_ENV: "development",
        SESSION_SECRET: "",
      });

      loaded = env.SESSION_SECRET;
    });

    it("falls back to the placeholder", () => {
      expect(loaded).toBe(PLACEHOLDER);
    });
  });

  describe("in a production build with an empty NODE_ENV", () => {
    let loaded: string | undefined;

    beforeAll(async () => {
      const { env } = await loadEnv({
        MODE: "production",
        NODE_ENV: "",
        SESSION_SECRET: "real-secret",
      });

      loaded = env.NODE_ENV;
    });

    it("resolves to production from the build mode", () => {
      expect(loaded).toBe("production");
    });
  });
});
