import { NextResponse } from "next/server";
import { coach } from "@/lib/engine/coach";
import { retrieveForQuery } from "@/lib/onet/retrieve";
import { chatCompletion } from "@/lib/ai/openrouter";
import { parseChatRequest } from "@/lib/chat/validate";

// Node is the default runtime; the service-role Supabase client and OpenRouter
// call run server-side here. (Route segment `runtime` config is incompatible
// with cacheComponents, so it is intentionally omitted.)

/**
 * POST /api/chat — one grounded, cited coaching turn (ADR-0002).
 * Body: { message: string }. Returns { answer, citations, grounded }.
 *
 * Secrets stay server-side (ADR-0004): this handler calls the service-role
 * Supabase client and OpenRouter; none of that reaches the browser.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseChatRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  try {
    const result = await coach(parsed.message, {
      retrieve: retrieveForQuery,
      generate: chatCompletion,
    });
    return NextResponse.json(result);
  } catch (err) {
    // Log the detail server-side; return a safe, generic message to the client.
    console.error("[/api/chat] engine error:", err);
    return NextResponse.json(
      { error: "Something went wrong answering that. Please try again." },
      { status: 502 },
    );
  }
}
