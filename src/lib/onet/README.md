# O\*NET retrieval layer

This folder is the **data-source + retrieval** layer for O\*NET occupational data
(see `docs/architecture/technical-architecture.md` and ADR-0001).

Responsibilities (built during the vertical slice — see `docs/product/04-backlog.md`):

- Query the bulk-loaded O\*NET 31.1 tables in Supabase Postgres.
- Turn a user's question into a retrieval over occupations (match, explore,
  similar careers, pay, skills & steps).
- Return **grounded, cited** result objects — every answer traces to specific
  O\*NET occupation(s) — for the Closed-RAG engine (ADR-0002) to speak from.

Nothing here calls the LLM. Keeping retrieval separate from generation is what
lets the conversation engine stay grounded and auditable.

_Placeholder — no implementation yet._
