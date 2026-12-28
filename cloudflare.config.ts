import { bindings, defineConfig } from 'cf/config';

// The Worker that `astro build` packages and `cf deploy --prebuilt` publishes. The D1
// commands (migrations, ingestion, snapshots) still run through Wrangler and read
// wrangler.jsonc, so keep the D1 names and IDs equal in both files.
//
// Production is chosen with CLOUDFLARE_ENV, never with `ctx.mode`: Vite's default build
// mode is also "production", so a plain test build would get the production database.
const production = process.env.CLOUDFLARE_ENV === 'production';

export default defineConfig({
  accountId: '3e956f73c2ce2c6bad7638a31ab76d99',
  worker: {
    // The local name keeps a mistaken deploy of a test build away from the live site.
    name: production ? 'learnaprop' : 'learnaprop-local',
    entrypoint: '@astrojs/cloudflare/entrypoints/server',
    compatibilityDate: '2026-11-05',
    compatibilityFlags: ['nodejs_compat'],
    // urbanlabs.fyi is attached in the Cloudflare dashboard; deploys leave it alone.
    workersDev: production,
    previewUrls: false,
    observability: { enabled: true, traces: { enabled: true } },
    env: production
      ? {
          // Alerts stay hidden until TURNSTILE_SITE_KEY and EMAIL_FROM are added here and the
          // BREVO_API_KEY, TURNSTILE_SECRET_KEY and ALERT_TOKEN_SECRET secrets exist (docs/deployment.md).
          EMAIL_PROVIDER: bindings.text('brevo'),
          DB: bindings.d1({
            name: 'learnaprop',
            id: '1b9916a8-60ff-4d90-8e10-94216c4e9723',
          }),
        }
      : {
          // Local development and E2E only: Turnstile's documented always-pass test keys, a
          // throwaway token secret, and the log email adapter.
          EMAIL_PROVIDER: bindings.text('log'),
          TURNSTILE_SITE_KEY: bindings.text('1x00000000000000000000AA'),
          TURNSTILE_SECRET_KEY: bindings.text(
            '1x0000000000000000000000000000000AA',
          ),
          ALERT_TOKEN_SECRET: bindings.text(
            'local-development-only-not-a-real-secret-000',
          ),
          DB: bindings.d1({
            name: 'learnaprop-local',
            id: '00000000-0000-0000-0000-000000000000',
          }),
        },
  },
});
