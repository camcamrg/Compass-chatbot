# CLAUDE.md — working rules for this repo

Compass is a conversational career coach that answers **only** from U.S.
Department of Labor **O\*NET** data. Read this before changing code.

## Read first

- Product: [`docs/product/`](docs/product) — vision, scope, epics, backlog.
- Architecture: [`docs/architecture/technical-architecture.md`](docs/architecture/technical-architecture.md).
- Decisions: [`docs/adr/`](docs/adr) — **read the ADRs before changing
  architecture, data flow, dependencies, or security.**

## Decisions (ADRs) are binding

- Accepted ADRs are the rules. Do not quietly contradict one.
- To change a decision, **add a new ADR** that supersedes the old one and link
  both ways. Never edit the decision out of an existing ADR, and never delete one.
- Any architecturally significant change (new service/module, datastore or schema
  change, new dependency, API contract, auth/caching/retry choice) ships with its
  own ADR in the same commit.

## Non-negotiables

1. **Grounding.** Answers come only from retrieved O\*NET records and cite the
   occupation(s) used. The LLM phrases; it is never the source of facts and never
   touches the database. Out-of-scope / no-match are handled honestly, not faked.
   (ADR-0002)
2. **Secrets stay server-side.** `SUPABASE_SERVICE_ROLE_KEY` and
   `OPENROUTER_API_KEY` are read only via `serverEnv()` in `src/lib/env.ts`, only
   in server code. Never `NEXT_PUBLIC_` a secret. Never commit `.env*` (only
   `.env.example`). Data-source modules import `server-only`. (ADR-0004)
3. **O\*NET attribution** stays visible in the product, verbatim, with `O*NET®`
   used as an adjective. (ADR-0006)
4. **Layering.** Keep retrieval (`src/lib/onet`, Supabase) separate from
   generation (the OpenRouter call). Presentation (`src/app`, `src/components`)
   does not talk to the database directly.

## Design system (defined — ADR-0007)

- The "warm coach" design system is owner-defined and lives in the MUI theme.
  Tokens are in `src/theme/palette.ts`; the theme maps them in `src/theme/theme.ts`.
  **Never hard-code colours, fonts, or radii in components** — read theme tokens
  (`theme.vars.palette.*`, `radii`), and change the design only in `src/theme/*`.
- Light + dark follow the OS via CSS variables (`colorSchemeSelector: "media"`).
  Fonts: Plus Jakarta Sans (headings/actions, 600), Lexend (body/chat, 400/500).
- Use terracotta (`primary`) **sparingly** — send button, active quick-reply
  pills, key CTAs. Ochre (`secondary`) always uses dark text (white on ochre
  fails contrast). Light-mode terracotta is `#B35437` so white text meets AA
  (4.95:1) — see ADR-0007.
- **Colors in `sx` must be scheme-aware tokens**, never baked values. Use MUI
  string tokens (`bgcolor: "background.paper"`, `borderColor: "divider"`,
  `bgcolor: "chat.botBubble"`) or `theme.vars.palette.*`. **Never** use concrete
  `theme.palette.*` values in `sx` — with the `media` color scheme those resolve
  to the default (light) scheme at build time and do NOT switch in dark mode
  (this caused dark-mode cream text on a white bubble). String tokens also work in
  Server Components, where function-form `sx` cannot cross the server/client line.

## Quality bar (for real feature code, not the scaffold)

- Tests: enumerate use cases as Gherkin and make them executable
  (`bdd-comprehensive-testing`, `comprehensive-test-strategy`).
- Security: threat-model anything touching input, data, or secrets
  (`owasp-secure-coding-bdd`, `secret-management`).
- UI: WCAG 2.2 AA and cross-device support
  (`universal-accessibility-wcag`, `universal-browser-device-support`).
- Back factual claims with evidence; don't report work "done/secure/tested"
  without it (`skeptical-audit`).

## Commands

```bash
npm run dev     # local dev server
npm run build   # production build (also typechecks)
npm run lint    # eslint
```

Environment: copy `.env.example` to `.env.local` and fill it in.
