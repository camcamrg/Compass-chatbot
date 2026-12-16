import "server-only";
import { serverEnv } from "@/lib/env";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Minimal OpenRouter chat call (ADR-0004). Server-only — the key is read from
 * server env and never reaches the browser. Low temperature keeps the model
 * close to the grounded context it is given.
 */
export async function chatCompletion(messages: ChatMessage[]): Promise<string> {
  const { openRouterApiKey, openRouterModel, openRouterBaseUrl } = serverEnv();

  const res = await fetch(`${openRouterBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openRouterApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: openRouterModel,
      messages,
      temperature: 0.2,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`OpenRouter error ${res.status}: ${detail.slice(0, 300)}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim() === "") {
    throw new Error("OpenRouter returned no content");
  }
  return content.trim();
}
