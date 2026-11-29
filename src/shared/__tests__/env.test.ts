import { afterEach, describe, expect, it, vi } from "vitest";
import { getAppEnv } from "../env";

describe("getAppEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("when NEXT_PUBLIC_APP_ENV is local, should return local", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "local");
    expect(getAppEnv()).toBe("local");
  });

  it("when NEXT_PUBLIC_APP_ENV is missing, should throw", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "");
    expect(() => getAppEnv()).toThrow("Unsupported APP_ENV:");
  });

  it("when NEXT_PUBLIC_APP_ENV is unsupported, should throw", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    expect(() => getAppEnv()).toThrow("Unsupported APP_ENV: production");
  });
});
