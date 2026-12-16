# MVP Scope — Career Coach ("Compass")

> Status: **Draft for review** · Date: 2026-12-16 · Owner: Cameron
> Part 2 of the product spec. Builds on [01-mvp-vision.md](01-mvp-vision.md).

## Scope statement

Ship a single, login-free conversational career coach, deployed live on Vercel with an
O*NET knowledge base in Supabase. Every one of the five capabilities draws from the
**same O*NET retrieval engine**, so they ship together as one coherent MVP rather than as
five separate builds.

## In scope — MVP (day one)

**The platform**
- Conversational chat UI (Next.js + Material UI), works for a stranger on any device/browser.
- Server-side service layer that calls the AI model through a gateway (OpenRouter); **API keys never reach the browser.**
- **Closed RAG** over the O*NET 31.1 database loaded into Supabase Postgres.
- Every answer **cites the O*NET occupation(s)** it used; graceful **"no match / out of scope"** handling — no hallucination.
- Required O*NET attribution shown in the app.

**The five capabilities** (all conversational, all grounded + cited)
1. Match me to careers (interests, strengths, likes/dislikes → fitting occupations + why).
2. Explore a career in depth (tasks, skills, knowledge, education, pay, outlook).
3. Careers like this one (related occupations by overlapping skills/tasks).
4. Pay scale & comparison (wage ranges + outlook; compare 2+ careers side by side).
5. Skills & steps to get there (skills/knowledge/education a target career needs; gaps vs. the user's background).

## Fast-follow (right after MVP is live and working)

- Richer side-by-side **comparison view** (visual, beyond in-chat text).
- **Session recap / shareable summary** ("here's what we found") the user can copy or save.
- Light **onboarding** that routes explorer vs. changer vs. student into the right opening.

## Out of scope — v1 (deliberately deferred, with the reason)

- **User accounts & saved history** — adds auth, personal-data storage, and row-level
  security. Not needed to prove the coach works. *(See open decision below.)*
- **Formal scored assessments** (official O*NET Interest Profiler instrument) — the coach
  elicits interests conversationally instead; the formal quiz can embed later.
- **Live job postings / applications** — O*NET is occupational data, not open roles. A real
  job board is a separate data source and architecture decision.
- **Resume upload & tailoring** — replaced in vision by "skills & steps"; revisit later if wanted.
- **Multi-language, native mobile app, employer/HR features.**

## Decisions (resolved 2026-12-16 — each becomes an ADR)

1. **Accounts — login-free for v1.** No personal data to protect, nothing to save between
   visits yet; removes auth + row-level-security work from the MVP. Trade-off: the coach
   only remembers within the current session.
2. **Conversation memory — within-session only.** Follows from #1.
3. **Model provider — OpenRouter gateway, server-side.** Keys never reach the browser.

## Assumptions

- O*NET 31.1 is bulk-loaded into Supabase and refreshed per quarterly release (not live API).
- Free tiers of Vercel + Supabase are sufficient for v1 traffic.
- One developer (you + Claude), shipping incrementally.

## Success measures (carried from vision)

- Stranger goes from "I don't know" to **3+ fitting, cited careers** in one session.
- **100% of answers cite at least one O*NET occupation.**
- No-match / out-of-scope handled gracefully.
- Live on Vercel, works for someone who isn't you.
