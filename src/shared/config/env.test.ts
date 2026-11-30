import { describe, expect, it } from "vitest";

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
