# ADR-0004: Call the LLM via OpenRouter, server-side only

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

The conversation engine needs an LLM to phrase grounded answers (ADR-0002). We
must choose how to reach a model and where the call happens. The API key is a
secret and must never reach the browser.

## Decision drivers

- Keep the API key server-side; never in client bundles or the repo
  (`secret-management`).
- Freedom to switch models/providers without rewriting app code.
- Matches the class stack (OpenRouter as the AI gateway).

## Considered options

1. **OpenRouter as a single gateway, called only from server code.**
2. **A specific provider SDK** (e.g. one vendor) called from the server.
3. **Call the model from the browser** with a public key.

## Decision outcome

Chosen: **Option 1 — OpenRouter, server-side only.**

Option 3 is rejected outright: it would expose a secret and allow abuse of our
quota. Option 2 locks us to one vendor; OpenRouter lets us change models behind
one interface, which pairs well with Closed RAG where the model is swappable.

### Consequences

- Good: one integration, many models; model choice becomes a config/ADR decision,
  not a code rewrite.
- Good: the key lives only in server env (`serverEnv()` / `OPENROUTER_API_KEY`),
  so it cannot ship to the client.
- Bad / cost: OpenRouter is an extra intermediary (one more dependency and margin
  in the path, and its own availability to consider). Per-model behaviour still
  varies, so prompts may need per-model tuning.

## Confirmation

- `OPENROUTER_API_KEY` is read only via `serverEnv()`; there is no
  `NEXT_PUBLIC_` AI key. Any client-side import of server secret code fails the
  build (`server-only`).
- The model call lives in a server route/action, never a client component —
  verified by review and by `server-only` guards.
