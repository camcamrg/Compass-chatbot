/**
 * Centralised environment access.
 *
 * Secret handling rules (see ADR-0004 and the secret-management skill):
 *  - Server-only secrets (service role key, OpenRouter key) are read ONLY
 *    through `serverEnv()`, which refuses to run in the browser.
 *  - Nothing in this file ever logs or returns a secret's VALUE in an error;
 *    errors name the missing variable only.
 *  - Public values are prefixed NEXT_PUBLIC_* and are safe to ship to the
 *    client (they are not secrets).
 *
 * Real values live in `.env.local` (git-ignored). See `.env.example`.
 */

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
}

/** Public config — safe to reference from client components. */
export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
} as const;

/**
 * Server-only secrets. Call this only from server code (route handlers,
 * server components, server actions). Throws if invoked in the browser so a
 * secret can never be bundled into client output.
 */
export function serverEnv() {
  if (typeof window !== "undefined") {
    throw new Error("serverEnv() must not be called in the browser.");
  }
  return {
    supabaseUrl: required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseServiceRoleKey: required(
      "SUPABASE_SERVICE_ROLE_KEY",
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
    openRouterApiKey: required("OPENROUTER_API_KEY", process.env.OPENROUTER_API_KEY),
    // Model is configurable without code changes. Pick any model slug from
    // https://openrouter.ai/models. Default is a low-cost, capable option.
    openRouterModel: process.env.OPENROUTER_MODEL?.trim() || "anthropic/claude-3.5-haiku",
    openRouterBaseUrl:
      process.env.OPENROUTER_BASE_URL?.trim() || "https://openrouter.ai/api/v1",
  } as const;
}
