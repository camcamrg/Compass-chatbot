// Pure request validation for the chat API, extracted so its edge cases are
// unit-testable without the server-only engine/Supabase/OpenRouter chain.

export const MAX_MESSAGE_LEN = 2000;

export type ParsedChatRequest =
  | { ok: true; message: string }
  | { ok: false; status: number; error: string };

/**
 * Validate a POST /api/chat body. Accepts only `{ message: string }` with a
 * non-empty, not-too-long message. Returns a typed result the route turns into
 * a response.
 */
export function parseChatRequest(body: unknown): ParsedChatRequest {
  const message =
    typeof body === "object" && body !== null && "message" in body
      ? (body as { message: unknown }).message
      : undefined;

  if (typeof message !== "string" || message.trim() === "") {
    return { ok: false, status: 400, error: "A non-empty `message` is required." };
  }
  if (message.length > MAX_MESSAGE_LEN) {
    return { ok: false, status: 400, error: `Message too long (max ${MAX_MESSAGE_LEN} characters).` };
  }
  return { ok: true, message };
}
