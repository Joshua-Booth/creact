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

// env parses its variables once, on import, so this loads a fresh copy as a
// production build started without NODE_ENV or SESSION_SECRET would.
describe("env in a production build without NODE_ENV", () => {
  let loadError: unknown;
  let loggedErrors: unknown[][] = [];

  beforeAll(async () => {
    const errorLog = vi.spyOn(console, "error");

    vi.stubEnv("SKIP_ENV_VALIDATION", "0");

    vi.stubEnv("MODE", "production");

    vi.stubEnv("NODE_ENV", undefined);

    vi.stubEnv("SESSION_SECRET", undefined);

    vi.resetModules();

    try {
      await import("./env");
    } catch (error) {
      loadError = error;
    }

    // restoreMocks clears the spy before each test, so keep its calls now.
    loggedErrors = [...errorLog.mock.calls];
  });

  afterAll(() => {
    vi.unstubAllEnvs();

    vi.resetModules();
  });

  it("fails on SESSION_SECRET instead of using the placeholder", () => {
    const issues = loggedErrors.flat().find(Array.isArray) as
      | { path: unknown[] }[]
      | undefined;

    expect(loadError).toBeInstanceOf(Error);
    expect(issues?.map((issue) => issue.path)).toEqual([["SESSION_SECRET"]]);
  });
});
