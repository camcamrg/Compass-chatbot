import { NextResponse } from "next/server";
import { coach } from "@/lib/engine/coach";
import { searchOccupations } from "@/lib/onet/retrieve";
import { chatCompletion } from "@/lib/ai/openrouter";

// Node is the default runtime; the service-role Supabase client and OpenRouter
// call run server-side here. (Route segment `runtime` config is incompatible
// with cacheComponents, so it is intentionally omitted.)
const MAX_MESSAGE_LEN = 2000;

/**
 * POST /api/chat — one grounded, cited coaching turn (vertical slice).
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

  const message =
    typeof body === "object" && body !== null && "message" in body
      ? (body as { message: unknown }).message
      : undefined;

  if (typeof message !== "string" || message.trim() === "") {
    return NextResponse.json({ error: "A non-empty `message` is required." }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LEN) {
    return NextResponse.json(
      { error: `Message too long (max ${MAX_MESSAGE_LEN} characters).` },
      { status: 400 },
    );
  }

  try {
    const result = await coach(message, {
      retrieve: searchOccupations,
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
