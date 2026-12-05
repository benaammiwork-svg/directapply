import js from "@eslint/js";
import tseslint from "typescript-eslint";

// Shared flat config for workspace packages. The Next.js app keeps its own
// eslint.config.mjs so its framework rules stay unchanged.
export default tseslint.config(
  {
    ignores: ["**/node_modules/**", "**/.next/**", "**/dist/**", "**/build/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
);
