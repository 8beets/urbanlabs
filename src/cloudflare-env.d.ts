// The Astro Cloudflare adapter always adds the static assets binding to the Worker
// (.cloudflare/output); cloudflare.config.ts leaves it to the adapter.
declare namespace Cloudflare {
  interface Env {
    ASSETS: Fetcher;
  }
}
