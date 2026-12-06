# Cloudflare Deployment

Run these commands from `apps/web` after the application checks pass:

1. `pnpm exec opennextjs-cloudflare build`
2. `pnpm exec opennextjs-cloudflare preview`
3. `pnpm exec wrangler deploy`

Do not run database migrations or fixture scripts as part of a deployment.

## Worker values for `/jobs`

Set these as Worker runtime values in Cloudflare before the first request. Use the Cloudflare dashboard or an operator-run command; never put values in `wrangler.jsonc` or the repository.

| Name | How it is set |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Worker variable, supplied by the operator. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Worker variable or secret, supplied by the operator. This is the publishable key, not the service-role key. |
| `NEXT_PUBLIC_SITE_URL` | Worker variable. It is currently required by the environment schema even though no application code consumes it. |

The Worker **must never** receive `SUPABASE_SERVICE_ROLE_KEY`. The `/jobs` read path uses the publishable key.

## Access rules

- The agent must not log in to Cloudflare, run `wrangler login`, or handle any Cloudflare token or secret value.
- If authentication is missing, stop and ask the operator.
- The current `wrangler.jsonc` defines no variables or secrets, so a successful deployment with a working `/jobs` is **unverified** until the operator configures them and smoke-tests the page.
