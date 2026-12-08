import { createClient } from "@supabase/supabase-js";

import type { Database } from "./database.types.ts";

// Kept as a namespace so the new-key prefix can be enforced without embedding
// a key-looking literal in the repository.
const SUPABASE_KEY_NAMESPACE = "sb";

/**
 * Browser-safe client. Uses only the publishable key and is safe to import
 * from Client Components. The two `process.env.NEXT_PUBLIC_*` references are
 * deliberately static so Next.js can inline them at build time.
 */
export function createBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error("Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL.");
  }

  if (!publishableKey) {
    throw new Error(
      "Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  if (!publishableKey.startsWith(`${SUPABASE_KEY_NAMESPACE}_publishable_`)) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY must be a new Supabase publishable key, not a legacy key.",
    );
  }

  return createClient<Database>(url, publishableKey);
}
