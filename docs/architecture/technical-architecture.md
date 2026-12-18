# Compass — Technical Architecture

_Status: living document · Last updated: 2026-12-16_

Compass is a conversational career coach. A person talks to it in plain language;
it answers only from the U.S. Department of Labor **O\*NET 31.1** dataset, and it
cites the occupation(s) behind every answer. This document describes how the
system is built and why. The _why_ for each significant choice lives in an ADR
under [`docs/adr/`](../adr); this document links to them rather than repeating the
reasoning.

See the product definition in [`docs/product/`](../product): vision (01), scope
(02), epics & features (03), backlog (04). The concepts and relationships the
data represents are in the [domain model](domain-model.md).

---

## 1. Goals and constraints

**Product goals (v1)**

- One grounded, cited answer across five capabilities: get matched, explore a
  career in depth, find similar careers, see pay, and see the skills & steps to
  get there (features F3.1–F3.5 in the epics doc).
- Conversational, not a search box.
- Never invents facts: answers come only from O\*NET (Closed RAG).

**Hard constraints**

- **Grounding:** every factual claim traces to specific O\*NET occupation(s); no
  match and out-of-scope are handled gracefully, not hallucinated (ADR-0002).
- **Secrets stay server-side:** AI and database keys are never shipped to the
  browser or committed (ADR-0004, `secret-management`).
- **Attribution:** the O\*NET CC BY 4.0 notice ships in the product (§8).
- **Accessibility:** UI targets WCAG 2.2 AA (`universal-accessibility-wcag`).
- **Login-free v1:** no accounts; memory lasts only within a session (ADR-0003).

---

## 2. Layered architecture

Compass follows a classic layered separation (Fowler, _Patterns of Enterprise
Application Architecture_) mapped onto a three-tier deployment: a Next.js front
end, server-side logic in the same Next.js app (route handlers / server
actions), and Supabase Postgres as the store (ADR-0005).

```
┌──────────────────────────────────────────────────────────────┐
│ PRESENTATION  (client)                                         │
│   Next.js App Router + Material UI                             │
│   Chat UI, message list, capability affordances                │
│   src/app/**, src/components/**, src/theme/**                  │
└───────────────┬──────────────────────────────────────────────┘
                │  fetch (same-origin)
┌───────────────▼──────────────────────────────────────────────┐
│ SERVICE / DOMAIN  (server — never reaches the browser)         │
│   Route handlers / server actions                              │
│   Conversation engine (Closed RAG): intent → retrieve →        │
│   compose grounded answer → cite                               │
│   Calls the LLM via OpenRouter (server-side key)               │
│   src/app/api/**, src/lib/**                                   │
└───────┬───────────────────────────────────┬──────────────────┘
        │ retrieval (SQL)                    │ generation
┌───────▼───────────────────────┐  ┌────────▼──────────────────┐
│ DATA SOURCE                    │  │ AI GATEWAY                │
│   Supabase Postgres            │  │   OpenRouter → LLM        │
│   O*NET 31.1 (bulk-loaded)     │  │   (server-side only)      │
│   src/lib/supabase, src/lib/onet│ │   ADR-0004                │
│   ADR-0001                     │  └───────────────────────────┘
└────────────────────────────────┘
```

**The rule that keeps it honest:** retrieval (data source) is separate from
generation (AI gateway). The engine retrieves grounded O\*NET records first, then
asks the LLM to phrase an answer _from those records only_. The LLM never reaches
the database and is never the source of facts. This is what makes answers
auditable and is the core of the Closed-RAG design (ADR-0002).

---

## 3. Repository structure

```
Compass-chatbot/
├── src/
│   ├── app/              Presentation + routing (App Router)
│   │   ├── layout.tsx    Root layout: MUI cache + theme providers
│   │   ├── page.tsx      Home / chat screen
│   │   └── api/chat/     POST route: one grounded, cited coaching turn
│   ├── components/       Presentation (layout, home, chat)
│   ├── theme/            Design system — palette.ts + theme.ts hold the tokens
│   └── lib/
│       ├── env.ts        Central env access; server secrets guarded
│       ├── supabase/     Data-source client (server-only)
│       ├── onet/         O*NET retrieval layer (grounding)
│       ├── ai/           OpenRouter client (server-only)
│       └── engine/       Closed-RAG coach (pure, dependency-injected) + tests
├── db/migrations/        SQL schema (run in Supabase)
├── scripts/              load-onet.mjs — O*NET bulk loader
├── docs/
│   ├── product/          Vision, scope, epics, backlog
│   ├── architecture/     This document
│   └── adr/              Architecture Decision Records
├── CLAUDE.md             Rules for AI-assisted changes to this repo
└── .env.example          Required environment variables (no secrets)
```

---

## 4. Data architecture — O\*NET

- **Source of truth:** O\*NET 31.1 Database, published by USDOL/ETA, licensed
  **CC BY 4.0** (commercial use permitted with attribution).
- **Access strategy:** the full database is **bulk-loaded** into Supabase
  Postgres rather than queried live from the O\*NET Web Services API (ADR-0001).
  Rationale in the ADR: predictable latency, no third-party rate limits in the
  request path, and SQL joins across O\*NET's relational tables.
- **Join key:** the **O\*NET-SOC code** (e.g. `15-1252.00`) links occupations to
  their skills, tasks, knowledge, interests, wages, education, and related
  occupations.
- **Refresh:** O\*NET updates roughly quarterly. Re-loading a new release is an
  operational task (expand/contract load into versioned tables), not a schema
  rewrite — tracked in the backlog, Phase 3.
- **Verify at load time:** exact table headers and row counts for 31.1 are
  confirmed against the downloaded files when the loader is built; figures quoted
  during research are treated as `reported`, not `proven`, until then.

---

## 5. Conversation engine (Closed RAG)

Per-message flow, server-side:

1. **Receive** the user's message + the in-session conversation state.
2. **Interpret** intent and which capability applies (match / explore / similar /
   pay / skills & steps).
3. **Retrieve** the relevant O\*NET records from Supabase (the `onet` layer).
4. **Decide**: enough grounded data to answer? If not, say so (no-match / out of
   scope) rather than guess.
5. **Compose**: ask the LLM (via OpenRouter) to phrase an answer **using only the
   retrieved records**, and to name the occupation(s) it used.
6. **Return** the answer plus its citations to the UI.

Grounding is enforced by construction (step 5 is the only place generation
happens, and it is fed only retrieved data), not by trusting the model. ADR-0002.

**Implemented in the first slice** (ADR-0008): `src/lib/engine/coach.ts` is this
flow, pure and dependency-injected (so it is unit-tested without a DB or model);
`src/lib/onet/retrieve.ts` is step 3 (Postgres text search); `src/lib/ai/openrouter.ts`
is step 5; `src/app/api/chat/route.ts` wires them. The slice answers "explore a
career" from Occupation Data; it needs a Supabase project and an OpenRouter key to
run live (see `docs/setup/vertical-slice-setup.md`).

---

## 6. Security

- Secrets (`SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`) are read only
  through `serverEnv()` and only in server code; `src/lib/supabase/server.ts`
  imports `server-only` so any accidental client import fails the build.
- `.env*` is git-ignored except the `.env.example` template; no secret value is
  ever logged (errors name the missing variable only).
- v1 collects **no accounts and no personal data**, which removes most PII risk
  (ADR-0003). When auth is added, reads move to an RLS-scoped anon client.
- Threat-model inputs to the LLM and any future user-supplied data with
  `owasp-secure-coding-bdd` before that code ships.

---

## 7. Deployment & operations

- **Hosting:** Vercel (Next.js native). Preview deploys per branch; production on
  the default branch.
- **Database:** Supabase (managed Postgres).
- **Config:** environment variables set in Vercel + Supabase project; never in
  the repo.
- **Before launch:** define SLIs/SLOs and golden-signal instrumentation
  (`sre-operational-readiness`); confirm zero-downtime data reloads
  (`release-deployment-safety`). Tracked in backlog Phase 3.

---

## 8. Licensing & attribution

Compass must display: _"This application incorporates information from O\*NET 31.1
Database by the U.S. Department of Labor, Employment and Training Administration
(USDOL/ETA), used under the CC BY 4.0 license. O\*NET® is a trademark of
USDOL/ETA."_ It ships in the app footer today (`src/app/page.tsx`) and must remain
visible in the product. `O*NET®` is used as an adjective. ADR-0006.

---

## 9. Open items

- Exact O\*NET 31.1 table list, headers, and row counts — verify at loader build.
- Embeddings vs. structured SQL retrieval for "match" and "similar" — to be
  decided when the vertical slice is built (will get its own ADR).
- Design system — **defined** (ADR-0007): warm palette, Plus Jakarta Sans +
  Lexend, light/dark via CSS variables. Tokens in `src/theme/palette.ts`. All
  text pairs meet WCAG AA (light terracotta deepened to `#B35437`).
- Model selection on OpenRouter — to be decided with a cost/quality ADR.
```
