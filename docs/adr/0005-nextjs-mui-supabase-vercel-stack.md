# ADR-0005: Next.js + Material UI + Supabase + Vercel, layered

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

We need a stack to build and ship a conversational web app with server-side logic
(grounding, LLM calls) and a Postgres store, deployable quickly, and organised so
responsibilities stay separated (presentation vs. service/domain vs. data).

## Decision drivers

- One framework that covers UI and server endpoints (keep secrets server-side).
- Managed Postgres with low operational overhead.
- First-class, low-friction hosting with preview deploys.
- A component library so UI work is accessible and consistent by default.
- Alignment with the class's reference stack.

## Considered options

1. **Next.js (App Router) + Material UI, Supabase Postgres, hosted on Vercel.**
2. A separate SPA (e.g. plain React/Vite) + a standalone API service + a
   self-managed Postgres.
3. Next.js + a utility-CSS approach (e.g. Tailwind) instead of a component kit.

## Decision outcome

Chosen: **Option 1.**

Next.js gives us presentation and server logic in one app, so the AI/DB keys stay
server-side without a separate backend. Supabase removes database ops. Vercel is
the native host. Material UI gives accessible components and a single theme as the
design-system seam (`src/theme/theme.ts`). The layers map onto Fowler's
presentation / service-domain / data-source separation (see architecture doc §2).

### Consequences

- Good: fast to ship; fewer moving services; secrets stay on the server;
  accessible components out of the box; one theme controls the design system.
- Good: preview deploy per branch aids review.
- Bad / cost: ties us to Next.js conventions (and this is a **new major, Next.js
  16**, with breaking changes — see `AGENTS.md`); couples hosting ergonomics to
  Vercel; MUI adds bundle weight and its own styling model (emotion) to learn.
- Bad / cost: App Router + server/client component boundaries are a real
  learning curve and a source of mistakes if the data-source layer leaks into a
  client bundle (mitigated by `server-only`).

## Confirmation

- The app builds and renders through the full toolchain (`npm run build` green as
  of 2026-12-16).
- Layer boundaries hold: data-source code is `server-only`; the theme is the one
  place design tokens live. Verified by review and build-time guards.
