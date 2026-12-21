import { NextResponse } from "next/server";
import { headers } from "next/headers";

/**
 * GET /api/health — presence-only diagnostics. Reports whether each required
 * environment variable is set (booleans only — never the secret values).
 *
 * GET /api/health?probe=1 — additionally makes a lightweight live call to
 * Supabase and OpenRouter and reports the result/error (no secrets), to diagnose
 * production config. The probe calls the LLM, so it is a temporary debugging aid.
 */
export async function GET(req: Request) {
  await headers(); // force dynamic so process.env is read at request time

  const env = {
    NEXT_PUBLIC_SUPABASE_URL: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    OPENROUTER_API_KEY: Boolean(process.env.OPENROUTER_API_KEY),
  };
  const model = process.env.OPENROUTER_MODEL?.trim() || "(default: openai/gpt-4o-mini)";

  if (new URL(req.url).searchParams.get("probe") !== "1") {
    return NextResponse.json({ ok: true, env, model });
  }

  const probe: { supabase: string; openrouter: string } = {
    supabase: "not run",
    openrouter: "not run",
  };

  try {
    const { getSupabaseAdmin } = await import("@/lib/supabase/server");
    const { count, error } = await getSupabaseAdmin()
      .from("occupation")
      .select("*", { count: "exact", head: true });
    probe.supabase = error ? `ERROR: ${error.message}` : `ok (${count ?? "?"} occupations)`;
  } catch (err) {
    probe.supabase = `ERROR: ${(err as Error)?.message ?? err}`;
  }

  try {
    const { chatCompletion } = await import("@/lib/ai/openrouter");
    const out = await chatCompletion([{ role: "user", content: "Reply with the word OK." }]);
    probe.openrouter = `ok: ${out.slice(0, 40)}`;
  } catch (err) {
    probe.openrouter = `ERROR: ${(err as Error)?.message ?? err}`;
  }

  return NextResponse.json({ ok: true, env, model, probe });
}
