import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getEnv } from "@directapply/config";

import type { Database } from "./database.types.ts";

// Kept as a namespace so the new-key prefix can be enforced without embedding
// a key-looking literal in the repository.
const SUPABASE_KEY_NAMESPACE = "sb";

/**
 * Service-role client. Never import this module from a Client Component.
 *
 * `server-only` is a build-time guard: Next.js replaces it with an empty
 * module on the server and fails the build if this module reaches a client
 * bundle. The secret key is read lazily, never at module evaluation time.
 */
export function createServerClient() {
  const env = getEnv();
  const secretKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secretKey) {
    throw new Error(
      "Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  if (!secretKey.startsWith(`${SUPABASE_KEY_NAMESPACE}_secret_`)) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY must be a new Supabase secret key, not a legacy key.",
    );
  }

  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
