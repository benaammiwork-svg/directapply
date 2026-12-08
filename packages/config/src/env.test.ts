import { describe, expect, it } from "vitest";
import { parseEnv } from "./env.ts";

const validEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "publishable-test-key",
  NEXT_PUBLIC_SITE_URL: "https://example.com",
};

describe("parseEnv", () => {
  it("parses valid input", () => {
    const env = parseEnv(validEnv);

    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe(
      validEnv.NEXT_PUBLIC_SUPABASE_URL,
    );
    expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe(
      validEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );
    expect(env.NEXT_PUBLIC_SITE_URL).toBe(validEnv.NEXT_PUBLIC_SITE_URL);
  });

  it("reports missing required variables", () => {
    expect(() => parseEnv({})).toThrow(
      "Missing required environment variable(s): NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SITE_URL.",
    );
  });

  it("reports an invalid URL", () => {
    expect(() =>
      parseEnv({
        ...validEnv,
        NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
      }),
    ).toThrow(
      "Invalid environment variable(s): NEXT_PUBLIC_SUPABASE_URL: NEXT_PUBLIC_SUPABASE_URL must be a valid absolute URL",
    );
  });

  it("accepts an absent optional service role key", () => {
    const env = parseEnv(validEnv);

    expect(env.SUPABASE_SERVICE_ROLE_KEY).toBeUndefined();
  });

  it("accepts a present optional service role key", () => {
    const env = parseEnv({
      ...validEnv,
      SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
    });

    expect(env.SUPABASE_SERVICE_ROLE_KEY).toBe("test-service-role-key");
  });
});
