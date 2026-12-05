import { z } from "zod";

export const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url("NEXT_PUBLIC_SUPABASE_URL must be a valid absolute URL"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, "NEXT_PUBLIC_SUPABASE_ANON_KEY is required"),
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url("NEXT_PUBLIC_SITE_URL must be a valid absolute URL"),
  /** Server-only. Never import this value into a client bundle. */
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(1, "SUPABASE_SERVICE_ROLE_KEY must not be empty")
    .optional(),
});

export type Env = z.infer<typeof envSchema>;
export type EnvSource = Record<string, string | undefined>;

const requiredKeys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SITE_URL",
] as const satisfies readonly (keyof Env)[];

/**
 * Validates an explicit source object. No `process.env` access happens at
 * module evaluation time, so importing this module never breaks a static build.
 */
export function parseEnv(source: EnvSource = process.env): Env {
  const missing = requiredKeys.filter((key) => {
    const value = source[key];
    return value === undefined || value.trim() === "";
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(", ")}.`,
    );
  }

  const result = envSchema.safeParse(source);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => {
        const name = issue.path.join(".") || "environment";
        return `${name}: ${issue.message}`;
      })
      .join("; ");

    throw new Error(`Invalid environment variable(s): ${details}`);
  }

  return result.data;
}

export function getEnv(): Env {
  return parseEnv(process.env);
}
