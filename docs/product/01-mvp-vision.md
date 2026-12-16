# MVP Vision — Career Coach (working name: "Compass")

> Status: **Draft for review** · Date: 2026-12-16 · Owner: Cameron
> Part 1 of the product spec. Scope, epics/features, and backlog follow in later docs.
> Rename "Compass" anytime — it's a placeholder.

## Vision statement

A conversational career coach that helps people figure out what work fits them and
what it takes to get there — grounded entirely in the U.S. Department of Labor's
O*NET database, so every answer is honest, specific, and cited.

## The problem

People looking for career direction have two bad options today:

- **Government tools (O*NET OnLine, My Next Move)** are authoritative but feel like a
  search box and a wall of data. You have to already know what to look for.
- **Generic AI chatbots** are conversational but ungrounded — they invent job titles,
  guess at pay, and can't be trusted for a decision this important.

Nobody gets a *coach*: something that asks about you, draws out what you're good at and
what you like, and walks you to real careers — while showing its work.

## Who it's for (v1)

One product, designed around three people who all share the same need — **direction, backed by real data:**

1. **Explorers who feel stuck** — don't know what they want; need interests and
   strengths drawn out and turned into concrete, fitting careers.
2. **Career changers** — have experience and want to pivot; need "careers like mine"
   and a read on which of their skills transfer.
3. **Students / new grads** — early career, little experience; need plain-language
   guidance on directions, education paths, and entry points.

## What it does (core capabilities)

All five happen **in conversation**, grounded in O*NET, with sources cited:

1. **Match me to careers** — from interests, strengths, and likes/dislikes, surface
   fitting O*NET occupations and explain *why* each one fits.
2. **Explore a career in depth** — daily tasks, skills, knowledge, education, typical
   pay, and job outlook for any occupation.
3. **Careers like this one** — start from a job they know (current or dream) and find
   related occupations by overlapping skills and tasks.
4. **Pay scale & comparison** — show wage ranges and outlook, and compare two or more
   careers side by side.
5. **Skills & steps to get there** — for a target career, lay out the skills,
   knowledge, education, and experience it requires. For someone with a background,
   highlight which they likely already have and where the gaps are.

## What makes it different (value proposition)

- **Grounded, not guessing.** Closed RAG over O*NET 31.1 — it answers from trusted,
  cited data and says "I don't have that" instead of making things up.
- **A coach, not a search box.** It asks clarifying questions, remembers the session's
  context, and gives *you* a recommendation — not 900 links.
- **Shows its work.** Every answer names the O*NET occupation(s) it's based on.

## Guardrails / non-goals (v1)

- **Not a live job board.** O*NET describes occupations, not open postings. We guide the
  search; we don't list today's openings.
- **No fabricated facts.** Pay, outlook, skills, and tasks come only from O*NET. Out-of-scope
  or no-match is handled gracefully, never invented.
- **No sensitive-data collection** beyond what a session needs. (Accounts/history are a
  later decision, not v1-critical.)
- **Not financial, legal, or guaranteed-outcome advice.** It's guidance, clearly framed.

## Success measures (draft — we'll sharpen these)

- A stranger can go from "I don't know what I want" to **3+ fitting, cited careers** in one session.
- **Every answer cites at least one O*NET occupation.**
- No-match / out-of-scope questions are handled gracefully (no hallucination).
- The live Vercel app works for someone who isn't you, on a device that isn't yours.

## Attribution (required by O*NET license)

The app credits: *"This application incorporates information from O*NET 31.1 Database by the
U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the
CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA."*
