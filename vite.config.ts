// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Public (publishable) backend config. These are safe to ship in the client bundle.
// External hosts (e.g. Vercel) build from the Git repo, which does not contain the
// generated .env, so `import.meta.env.VITE_SUPABASE_*` would be replaced with
// `undefined` and the client would throw "Missing Supabase environment variable(s)"
// on hydration, blanking the whole app. These fallbacks keep the published build
// working on any host; a real VITE_* env var or .env value still wins.
const PUBLIC_SUPABASE = {
  url: "https://fbrgbmgijklxvaxuzbut.supabase.co",
  publishableKey: "sb_publishable_o-wdPQ0kciDIvH9aOwjm0g_krKiikLn",
  projectId: "fbrgbmgijklxvaxuzbut",
};

const publicEnvDefine = {
  "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(
    process.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"] || PUBLIC_SUPABASE.url,
  ),
  "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
      process.env["SUPABASE_PUBLISHABLE_KEY"] ||
      PUBLIC_SUPABASE.publishableKey,
  ),
  "import.meta.env.VITE_SUPABASE_PROJECT_ID": JSON.stringify(
    process.env["VITE_SUPABASE_PROJECT_ID"] ||
      process.env["SUPABASE_PROJECT_ID"] ||
      PUBLIC_SUPABASE.projectId,
  ),
};

// Vercel builds must emit the Build Output API bundle (.vercel/output), otherwise
// Vercel finds no static output or function to serve and every URL returns
// "404: NOT_FOUND". Locally / on other hosts we keep the plain node server.
const nitroPreset =
  process.env["NITRO_PRESET"] || (process.env["VERCEL"] ? "vercel" : "node-server");

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },

  nitro: {
    preset: nitroPreset,
  },

  vite: {
    define: publicEnvDefine,
  },
});
