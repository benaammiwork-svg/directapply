// Keep Next.js' static `process.env.NEXT_PUBLIC_*` references typed.
// These are inlined by the Next.js compiler at build time.
declare namespace NodeJS {
  interface ProcessEnv {
    readonly NEXT_PUBLIC_SUPABASE_URL?: string;
    readonly NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  }
}
