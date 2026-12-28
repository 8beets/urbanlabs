# ADR 0018: Deploy with cf, keep Wrangler for D1

Status: accepted

## Context

`@astrojs/cloudflare` 15 no longer reads Wrangler configuration. It needs
`cloudflare.config.ts`, writes the build to `.cloudflare/output/v1/`, and expects
Cloudflare's `cf` tool to deploy it. The migrations, ingestion, snapshots and local
database access all run through Wrangler and work as they are.

## Decision

- `cloudflare.config.ts` describes the Worker, and `cf deploy --prebuilt` publishes the
  build that was just checked.
- `wrangler.jsonc` stays, reduced to the D1 databases the commands need. A unit test
  fails if the two files name different databases.
- `CLOUDFLARE_ENV=production` still selects production. The build mode does not, because
  Vite's default mode is also `production` and test builds would get the live database.
- Other builds are named `learnaprop-local`, so deploying one by mistake cannot replace
  the live site.
- `urbanlabs.fyi` stays attached in the Cloudflare dashboard. `cf` only changes custom
  domains that the configuration lists.

## Consequences

- In CI, `cf deploy` stops when the Worker was changed in the dashboard in a way that
  conflicts with the configuration. Wrangler overwrote such changes. Copy the change
  into `cloudflare.config.ts`, or run the deploy once with `--force`.
- Local D1 state stays in `.wrangler/state`, shared by the commands and Astro.
