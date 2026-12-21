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

  // Which Supabase project is this deployment actually using? (public, non-secret)
  let supabaseRef: string | null = null;
  try {
    supabaseRef = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host.split(".")[0];
  } catch {
    supabaseRef = null;
  }

  if (new URL(req.url).searchParams.get("probe") !== "1") {
    return NextResponse.json({ ok: true, env, model, supabaseRef });
  }

  const probe: Record<string, string> = {
    supabase: "not run",
    search_occupations: "not run",
    retrieveForQuery: "not run",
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
    const { getSupabaseAdmin } = await import("@/lib/supabase/server");
    const { data, error } = await getSupabaseAdmin().rpc("search_occupations", {
      query: "registered nurse",
      max_results: 2,
    });
    probe.search_occupations = error
      ? `ERROR: ${error.message}`
      : `ok (${(data as unknown[])?.length ?? 0} rows)`;
  } catch (err) {
    probe.search_occupations = `ERROR: ${(err as Error)?.message ?? err}`;
  }

  try {
    const { retrieveForQuery } = await import("@/lib/onet/retrieve");
    const occ = await retrieveForQuery("registered nurse", 2);
    probe.retrieveForQuery = `ok (${occ.length} occupations, first: ${occ[0]?.title ?? "none"})`;
  } catch (err) {
    probe.retrieveForQuery = `ERROR: ${(err as Error)?.message ?? err}`;
  }

  try {
    const { chatCompletion } = await import("@/lib/ai/openrouter");
    const out = await chatCompletion([{ role: "user", content: "Reply with the word OK." }]);
    probe.openrouter = `ok: ${out.slice(0, 40)}`;
  } catch (err) {
    probe.openrouter = `ERROR: ${(err as Error)?.message ?? err}`;
  }

  return NextResponse.json({ ok: true, env, model, supabaseRef, probe });
}
