# Architecture Decision Records

This log records the **significant** decisions behind Compass and _why_ each was
made. One decision per file. Records are immutable once accepted: to change a
decision, add a new ADR and mark the old one `superseded by ADR-NNNN` — never
edit the decision out of an old record.

Format is MADR-style: Context, Decision Drivers, Considered Options (at least
two), Decision Outcome with consequences (including the costs), and Confirmation.

| ADR | Decision | Status |
|-----|----------|--------|
| [0001](0001-bulk-load-onet-into-supabase.md) | Bulk-load O\*NET 31.1 into Supabase Postgres | Accepted |
| [0002](0002-closed-rag-grounding.md) | Ground answers with Closed RAG (retrieve → generate → cite) | Accepted |
| [0003](0003-login-free-v1-session-memory.md) | Login-free v1 with session-only memory | Accepted |
| [0004](0004-openrouter-server-side-gateway.md) | Call the LLM via OpenRouter, server-side only | Accepted |
| [0005](0005-nextjs-mui-supabase-vercel-stack.md) | Next.js + MUI + Supabase + Vercel, layered | Accepted |
| [0006](0006-onet-attribution-cc-by.md) | Ship O\*NET CC BY 4.0 attribution in-product | Accepted |
| [0007](0007-design-system-theming.md) | Design system in the MUI theme (light + dark via CSS variables) | Accepted |
| [0008](0008-slice-occupation-retrieval.md) | First slice — "Explore a career" via Postgres text search | Accepted |
| [0009](0009-wages-from-bls-oews.md) | Wage data from BLS OEWS, joined by SOC | Accepted |

New records: copy [`0000-template.md`](0000-template.md) and take the next number.
