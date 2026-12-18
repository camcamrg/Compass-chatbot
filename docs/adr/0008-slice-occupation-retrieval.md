# ADR-0008: First slice — "Explore a career" via Postgres text search

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

We are building the first vertical slice: one thin, end-to-end path that proves a
grounded, cited answer from O\*NET (ADR-0002) flows from the UI to Supabase and
back. We must decide (a) how narrow the slice is and (b) how the engine finds the
occupation(s) to ground an answer.

## Decision drivers

- Prove the whole path (UI → API → retrieve → generate → cite) with the least
  data and infrastructure.
- Use real O\*NET data, not fabricated samples.
- Keep retrieval simple enough to stand up now; leave room to improve.
- Fast to load so the owner can see it working quickly.

## Considered options

**Slice scope**

1. **"Explore a career" using O\*NET Occupation Data only** (SOC code, title,
   description) for all occupations.
2. All five capabilities at once.
3. "Explore a career" but load skills, tasks, wages too before anything works.

**Retrieval method**

A. **Postgres text search** (full-text `tsvector` + `pg_trgm` fuzzy title match)
   over the bulk-loaded Occupation Data.
B. O\*NET Web Services search API, live per request.
C. Vector embeddings + semantic search.

## Decision outcome

Chosen: **Slice 1 + Retrieval A.** The slice answers "explore a career" from
Occupation Data (one O\*NET file, ~900 rows), retrieved by Postgres full-text and
trigram search, grounded and cited by O\*NET-SOC code.

This is the smallest real end-to-end path. Occupation Data is one file, so load is
quick. Postgres text search needs no extra infrastructure and ships with Supabase.
Skills, tasks, and wages are added in later slices once this path is proven.

### Consequences

- Good: minimal data + infra; real grounded answers; fast to load and demo; the
  retrieval seam (`src/lib/onet`) is established for later tables.
- Good: retrieval is reproducible and testable (deterministic SQL).
- Full-text matches are relevance-ranked (`ts_rank`, title weighted higher) via
  the `search_occupations` SQL function (migration 0002), so the best match comes
  first rather than an arbitrary row.
- Bad / cost: keyword/title search is still weak on semantic or synonym queries
  ("I like helping people" won't map well). Mitigation: embeddings later
  (option C) — a separate ADR; the engine's retrieval interface is designed so
  that swap doesn't touch the engine or UI.
- Bad / cost: answers are limited to title + description until more tables load,
  so depth is shallow in this slice (accepted; it is a slice).

## Confirmation

- Engine unit tests: a matched occupation yields a cited answer; no match yields a
  graceful "can't answer from O\*NET" response with no fabricated facts and no LLM
  call for facts (ADR-0002).
- The retrieval layer reads only from Supabase Postgres, never an O\*NET URL at
  request time (ADR-0001).
- A post-load smoke test returns a known occupation (e.g. 15-1252.00) by title.
```
