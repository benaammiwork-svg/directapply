import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tailwind CSS v4 is compiled by its Turbopack loader (Next.js 16 default bundler).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Workspace packages export TypeScript sources (no pre-build step).
  // Next.js 16 already transpiles workspace packages under Turbopack; this list
  // makes the intent explicit and keeps webpack builds working if ever needed.
  transpilePackages: [
    "@directapply/ui",
    "@directapply/db",
    "@directapply/config",
  ],
};

export default nextConfig;
