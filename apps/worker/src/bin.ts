import { createRequire, registerHooks } from "node:module";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";

// The worker is not a Next.js bundle, so "server-only" would throw. Point it
// at its published empty build instead of duplicating the service-role client.
// The guard still protects the web bundle, which never loads this file.
const require = createRequire(import.meta.url);
// Resolve from the shared db package, which declares the guard.
const guardPath = require.resolve("server-only", { paths: [dirname(require.resolve("@directapply/db"))] });
const serverBuild = guardPath.replace(/[\\/]index\.js$/, "/empty.js");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") {
      return { url: pathToFileURL(serverBuild).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

const { main } = await import("./cli.js");

const [subcommand, ...rest] = process.argv.slice(2);
process.exitCode = await main([subcommand ?? "", ...rest]);