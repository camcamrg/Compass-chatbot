# Compass — Career Coach

A conversational career coach for job seekers. You talk to it in plain language;
it answers **only** from U.S. government career data — the Department of Labor's
**O\*NET** dataset, plus **BLS** wage data — and cites the occupation(s) behind
every answer.

> **Status:** early scaffold. The Next.js + Material UI + Supabase toolchain is
> wired and builds; the conversational experience and the design system are not
> built yet. See [`docs/product/04-backlog.md`](docs/product/04-backlog.md).

## What it does (v1 goals)

Five capabilities over one grounded engine: get matched to careers, explore a
career in depth, find similar careers, see pay, and see the skills & steps to get
there. Full definition in [`docs/product/`](docs/product).

### Pay (wages)

O\*NET carries no wages, so pay answers come from the U.S. Bureau of Labor
Statistics **OEWS** survey (public-domain government data). Each occupation is
joined to its BLS figures by SOC code, and the coach cites real median/mean
salaries rather than inventing them — a registered nurse returns $97,550/yr from
BLS. Where BLS suppresses or top-codes a value, no number is shown. The source,
the join, and the alternatives considered are in
[ADR-0009](docs/adr/0009-wages-from-bls-oews.md); loading the BLS file is
described in [`.env.example`](.env.example) (`BLS_OEWS_FILE`).

## Stack

- **Next.js** (App Router) + **Material UI** — web app & server logic
- **Supabase** (Postgres) — bulk-loaded O\*NET 31.1 data + BLS OEWS wages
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

## What I Did

I created an AI chatbot for job seekers that uses the Department of Labour ONET
dataset as a closed RAG system. I chose GPT-4o-mini as the OpenAI model because it
works well at adhering to a closed RAG by answering strictly from provided sources.
I designed it to have a "warm coach" look using terracotta and ochre along with
Plus Jakarta Sans and Lexend and starting suggestions instead of a blank screen.
The core is a grounded pipeline that retrieves matching records from the database,
then feeds only those to the language model and returns with a cited answer or
honestly tells you when there's no match.

The data layers were built one at a time following the pattern load into supabase,
retrieve, cite:

- Occupations — titles & descriptions
- Tasks — day-to-day work
- Skills and Knowledge
- Interests (RIASEC) — makes "what fits me?" questions match careers by interests,
  not just keywords
- Education / Job Zones — schooling and preparation needed
- Wages — since ONET doesn't have pay data had to get it from BLS Occupational
  Employment and Wage Statistics (OEWS)

## What I Learned

I learned a bit about different AI models when trying to find the right one. I had
Claude try the chatbot with a few different models to see how they worked, the main
problem I found with the free ones were that they either had a use limit and were
constantly in use and wouldn't work or they had a slower speed and took far too long
to answer to be useful.

Another very useful thing was that without having the "Interests" layer if someone
said they liked research and science, the response they would get would be jobs that
matched "research" and "science" exactly instead of science based jobs that included
research, in other words you have to give the nuance for the chatbot to truly be
useful.
