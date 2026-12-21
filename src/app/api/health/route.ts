import { NextResponse } from "next/server";
import { headers } from "next/headers";

/**
 * GET /api/health — presence-only diagnostics. Reports whether each required
 * environment variable is set (booleans only — never the secret values), so a
 * deployment's config can be verified from the browser. Safe to expose.
 */
export async function GET() {
  await headers(); // force dynamic so process.env is read at request time

  return NextResponse.json({
    ok: true,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      OPENROUTER_API_KEY: Boolean(process.env.OPENROUTER_API_KEY),
    },
    model: process.env.OPENROUTER_MODEL?.trim() || "(default: openai/gpt-4o-mini)",
  });
}
