# ADR-0001: Bulk-load O\*NET 31.1 into Supabase Postgres

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

Compass answers only from O\*NET. We need the data in the request path with
predictable latency and the ability to join across O\*NET's relational tables
(occupations ↔ skills, tasks, knowledge, interests, wages, related occupations).
O\*NET ships two ways to consume it: a downloadable database (CSV/text/SQL/Excel)
under CC BY 4.0, and a hosted **Web Services API**.

## Decision drivers

- Low, predictable latency on every answer (grounding happens on each message).
- No third-party rate limits sitting in the user request path.
- Rich SQL joins and full-text/structured retrieval across the dataset.
- Supabase Postgres is already the chosen store (ADR-0005).
- O\*NET changes ~quarterly, so staleness between loads is acceptable.

## Considered options

1. **Bulk-load the O\*NET 31.1 database into Supabase Postgres.**
2. **Call the O\*NET Web Services API live** per request (with caching).
3. Hybrid: API live, cache responses in Postgres opportunistically.

## Decision outcome

Chosen: **Option 1 — bulk-load into Supabase Postgres.**

The data is a bounded, slowly-changing reference set, which is exactly what a
local relational copy is good for. It removes a network hop and an external
dependency from every answer and lets us use real SQL for retrieval.

### Consequences

- Good: predictable latency; no live rate limits; arbitrary joins and indexing;
  the whole dataset is available offline of O\*NET's servers.
- Good: retrieval is reproducible and auditable (fixed data per release).
- Bad / cost: we own a **data pipeline** — download, load, verify, and re-load on
  each quarterly release (expand/contract into versioned tables). Data can be up
  to one release stale between loads. We must carry the CC BY attribution with
  the loaded data (ADR-0006).
- Bad / cost: initial load and schema mapping is upfront work before any answer
  can be grounded.

## Confirmation

- A loader script + a verification step that asserts expected tables exist and
  row counts are within range for the named release (fail the load otherwise).
- The retrieval layer (`src/lib/onet`) reads only from Postgres, never from an
  external O\*NET URL at request time — enforced by review and by the absence of
  any O\*NET API client in the request path.

## More information

- Supersedes nothing. A future move to embeddings-based retrieval would be a
  separate ADR and does not change this load decision.
- O\*NET Web Services rate limits are unpublished / best-effort, which is part of
  why they are kept out of the request path (`reported`, from O\*NET docs).
