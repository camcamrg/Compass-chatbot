# BDD scenario index

The behavioral contract for Compass, as committed Gherkin (`features/**/*.feature`).
This index is the human-readable datastore over those files: every scenario, its
taxonomy, and how it's covered.

## Audiences

Compass v1 is login-free with a single role (ADR-0003), so there are two
audiences — derived with certainty from the code, not guessed:

- **anonymous** — the end user of the chat UI (the explorer / career-changer /
  student personas are use-case flavors of this one audience).
- **api-consumer** — a direct caller of `POST /api/chat`.

## How these are covered (honest scope)

This applies the core of `bdd-comprehensive-testing` (audiences → use-case ×
audience matrix → committed, tagged Gherkin), scoped to a student project:

- **automated** — exercised by the Vitest suite (`npm test`), which runs the
  pure/dependency-injected logic (engine grounding, interest routing, request
  validation). These are the fast, deterministic scenarios.
- **integration** — depends on live Supabase + OpenRouter, so it's verified by
  hitting the running app (locally and on the deployed URL) rather than wired to
  an automated runner. Each one below was confirmed manually during development.

The full enterprise machinery (a Cucumber runner binding every step, `check-bdd-*`
CI gates, append-only coverage log) is intentionally **not** installed here — it
would be disproportionate for this project. The `.feature` files remain the
single source of truth for the contract.

## Scenarios

### features/chat/grounded-answers.feature — domain: chat

| Scenario | category | quality | severity | coverage |
|---|---|---|---|---|
| A known occupation returns a grounded, cited answer | happy | functional | critical | integration (verified live) |
| No matching occupation is handled honestly | negative | reliability | critical | automated — `coach.test.ts` |
| An out-of-scope question is declined gracefully | negative | functional | high | integration |
| The answer adds no details beyond the provided records | adverse | reliability | critical | automated (prompt rule) + integration |
| An empty message produces a gentle prompt | empty-overflow | functional | medium | automated — `coach.test.ts` |
| Every grounded answer carries its citations | happy | functional | high | automated — `coach.test.ts` |
| Pay questions use loaded BLS wages, not invented figures | happy | functional | high | automated — `coach.test.ts` |
| Pay questions degrade honestly when wages are not loaded | empty-overflow | reliability | medium | automated (best-effort attach) + integration |

### features/chat/retrieval.feature — domain: chat

| Scenario | category | quality | severity | coverage |
|---|---|---|---|---|
| A conversational question matches the right occupation | happy | functional | high | integration (verified live) |
| A terse query matches | happy | functional | high | integration (verified live) |
| A fit question is answered by interest, not keywords | happy | functional | high | automated (routing) + integration |
| Gibberish returns no match | negative | reliability | high | automated — `coach.test.ts` |
| Answers draw on tasks, skills, knowledge, and preparation | happy | functional | medium | automated (context) + integration |
| A missing descriptor table does not break the answer | error | reliability | high | automated (resilient path) + integration |

### features/chat/api.feature — domain: chat

| Scenario | category | quality | severity | coverage |
|---|---|---|---|---|
| A valid request returns a grounded answer | happy | functional | critical | integration (verified live) |
| An empty message is rejected | boundary | functional | high | automated — `validate.test.ts` |
| A whitespace-only message is rejected | boundary | functional | medium | automated — `validate.test.ts` |
| A missing message field is rejected | negative | functional | high | automated — `validate.test.ts` |
| A non-string message is rejected | negative | functional | medium | automated — `validate.test.ts` |
| An over-long message is rejected | boundary | performance | medium | automated — `validate.test.ts` |
| Malformed JSON is rejected | error | functional | medium | integration (route; verified via curl) |
| A backend failure returns a safe, generic error | error | security | critical | integration (verified via curl 502) |
| SQL-injection-looking input is treated as plain text | adverse | security | high | automated — `validate.test.ts` + parameterized queries |

### features/chat/interests.feature — domain: chat

| Scenario | category | quality | severity | coverage |
|---|---|---|---|---|
| A fit question is detected | happy | functional | medium | automated — `interest.test.ts` |
| A plain lookup is not treated as a fit question | negative | functional | high | automated — `interest.test.ts` |
| "Outdoors" maps to the Realistic type | happy | functional | medium | automated — `interest.test.ts` |
| "Helping people" maps to the Social type | happy | functional | medium | automated — `interest.test.ts` |
| A blended interest selects up to two types | boundary | functional | low | automated — `interest.test.ts` |
| A fit question with no recognized interest words selects nothing | empty-overflow | functional | low | automated — `interest.test.ts` |
| Interest words match whole words only | edge | reliability | low | automated — `interest.test.ts` |

## Evidence ledger

- "Automated scenarios pass" — `observed`: `npm test` → 27 tests passing across
  `coach.test.ts`, `interest.test.ts`, `validate.test.ts`. Re-run: `npm test`.
- "Integration scenarios behave as specified" — `observed`: confirmed by querying
  the running app (local dev and the deployed URL) during development; **not**
  wired to an automated gate (`not-assessed` as a continuous check).
- "Input is not a SQL-injection vector" — `inferred` from code: queries use
  Supabase RPC/`.from()` parameters and the ranked-search function takes the
  query as a bound parameter (never string-concatenated). Not pen-tested.
- Limitation: the matrix covers the behaviors shipped to date. Wages now come from
  BLS OEWS (ADR-0009), joined by SOC code; employment outlook is still out of scope.
  Wage scenarios are `observed` in the engine test; the live "compare pay" path is
  `not-assessed` as a gate until the BLS file is loaded and queried against the app.
