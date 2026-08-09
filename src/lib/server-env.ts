/**
 * Public backend config defaults for the server runtime.
 *
 * External hosts (e.g. Vercel) run the built server without the generated .env
 * file, so `process.env.SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` can be
 * missing at request time — which makes authenticated server functions throw
 * "Missing Supabase environment variable(s)". Both values are publishable, so
 * we seed them when the host has not provided them. Anything already set by the
 * host wins, and secrets (service role key) are never defaulted here.
 */
const PUBLIC_SERVER_ENV_DEFAULTS: Record<string, string> = {
  SUPABASE_URL: "https://fbrgbmgijklxvaxuzbut.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_o-wdPQ0kciDIvH9aOwjm0g_krKiikLn",
  SUPABASE_PROJECT_ID: "fbrgbmgijklxvaxuzbut",
};

export function applyPublicServerEnvDefaults(): void {
  if (typeof process === "undefined" || !process.env) return;
  for (const [key, value] of Object.entries(PUBLIC_SERVER_ENV_DEFAULTS)) {
    if (!process.env[key]) process.env[key] = value;
  }
}
