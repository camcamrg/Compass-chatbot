# Compass — Career Coach

A conversational career coach for job seekers. You talk to it in plain language;
it answers **only** from the U.S. Department of Labor **O\*NET** dataset and cites
the occupation(s) behind every answer.

> **Status:** early scaffold. The Next.js + Material UI + Supabase toolchain is
> wired and builds; the conversational experience and the design system are not
> built yet. See [`docs/product/04-backlog.md`](docs/product/04-backlog.md).

## What it does (v1 goals)

Five capabilities over one grounded engine: get matched to careers, explore a
career in depth, find similar careers, see pay, and see the skills & steps to get
there. Full definition in [`docs/product/`](docs/product).

## Stack

- **Next.js** (App Router) + **Material UI** — web app & server logic
- **Supabase** (Postgres) — bulk-loaded O\*NET 31.1 data
- **OpenRouter** — LLM gateway, server-side only
- **Vercel** — hosting

Why each: see the [Architecture Decision Records](docs/adr).

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

`npm run build` produces a production build and typechecks; `npm run lint` runs
ESLint; `npm test` runs the Vitest suite. Behavioral scenarios (Gherkin) live in
[`features/`](features/INDEX.md).

## Project structure

```
src/app/        Presentation + routing (App Router)
src/theme/      Design system — theme.ts holds the tokens (placeholder)
src/lib/env.ts  Central env access; server secrets guarded
src/lib/supabase/  Server-only Supabase client (data source)
src/lib/onet/   O*NET retrieval layer (grounding)
docs/product/   Vision, scope, epics, backlog
docs/architecture/  Technical architecture
docs/adr/       Architecture Decision Records
CLAUDE.md       Rules for AI-assisted changes
```

## Documentation

- [Technical architecture](docs/architecture/technical-architecture.md)
- [Career domain model](docs/architecture/domain-model.md)
- [Architecture Decision Records](docs/adr/README.md)
- [Product docs](docs/product)
- [BDD scenarios & test coverage](features/INDEX.md)

## Attribution

This application incorporates information from O\*NET 31.1 Database by the U.S.
Department of Labor, Employment and Training Administration (USDOL/ETA), used
under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license.
O\*NET® is a trademark of USDOL/ETA.

Wage and employment figures are from the U.S. Bureau of Labor Statistics,
Occupational Employment and Wage Statistics (OEWS) — public-domain U.S.
government data (see [ADR-0009](docs/adr/0009-wages-from-bls-oews.md)).
