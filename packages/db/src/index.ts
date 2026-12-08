/**
 * Type-only entry point for @directapply/db.
 *
 * Import client factories from their explicit subpaths so a browser bundle
 * can never pull in the server-only Supabase client:
 *   @directapply/db/server
 *   @directapply/db/browser
 */
export type { Database } from "./database.types.ts";
