# Backlog — Compass

> Status: **Draft for review** · Date: 2026-12-16 · Owner: Cameron
> Part 4 of the product spec. Builds on the vision, scope, and epics docs.
> Repo: https://github.com/camcamrg/Compass-chatbot
>
> Tickets are in build order and grouped into four phases. Each has a user story,
> acceptance criteria, the feature it delivers (see 03-epics-and-features.md), and a
> priority. These are ready to become GitHub issues.

**Priority key:** 🔴 Must (MVP) · 🟡 Should (MVP polish) · 🟢 Could (fast-follow)

---

## Phase 0 — Project setup *(the kitchen, before we cook)*

### CMP-1 — Scaffold Next.js + Material UI app 🔴
*As a developer, I need the app skeleton so we have somewhere to build.*
- Next.js app with Material UI + a theme file runs at `localhost:3000`.
- Committed and pushed to the repo `main`.

### CMP-2 — Create & connect Supabase project 🔴
*As a developer, I need the database server so we can store O*NET.*
- Supabase project created (free tier).
- Keys stored in `.env.local`, **never committed**; server-side only.

### CMP-3 — CLAUDE.md + ADR decision log 🔴
*As a team, we need our decisions recorded so nothing drifts.*
- `docs/adr/` exists with ADRs for: Next.js + MUI, Supabase, Vercel, OpenRouter, login-free v1, bulk-load O*NET.
- `CLAUDE.md` tells Claude to read every ADR before changing code.
- Product spec docs moved into `docs/product/`.

### CMP-4 — Vercel deploy from GitHub 🔴
*As a stranger, I can reach the app at a public URL.*
- Repo connected to Vercel; pushes to `main` auto-deploy.
- A placeholder page is live at the Vercel URL.

---

## Phase 1 — Vertical slice *(one grounded, cited answer, live)*

### CMP-5 — O*NET core schema 🔴
*As the app, I need a schema keyed on O*NET-SOC code so I can join occupation data.*  **[F1.2]**
- Tables for occupations + skills, knowledge, abilities, tasks, interests, education/job zones, wages/outlook.
- O*NET-SOC code is the join key; O*NET version stored.
- Saved as a migration file in the repo.

### CMP-6 — Load O*NET 31.1 into Supabase 🔴
*As the app, I need the real O*NET data loaded so answers are grounded.*  **[F1.1]**
- O*NET 31.1 (CSV/JSON) loaded into the schema; row counts validated against source.
- Load is a repeatable, documented script.

### CMP-7 — Occupation search + indexes 🔴
*As the engine, I need to find relevant occupations fast.*  **[F1.3]**
- Text search over titles, descriptions, skills, tasks; indexes in place.
- A sample query returns the right occupation for a keyword.

### CMP-8 — Server-side OpenRouter gateway 🔴
*As a user, my questions reach a model without exposing any secret key.*  **[F2.1]**
- Model calls run in a server route via OpenRouter; key is server-side only.
- Confirmed the key never appears in browser network traffic.

### CMP-9 — Retrieve O*NET records at question time 🔴
*As the engine, I pull the relevant O*NET records for each question.*  **[F2.2]**
- Given a question, the service returns the top matching occupation records.

### CMP-10 — Grounded answer with citations 🔴
*As a user, I get an answer grounded in O*NET that names its sources.*  **[F2.3]**
- The answer uses only retrieved records and lists the O*NET occupation(s) it used.
- A spot-check shows no invented titles, pay, or skills.

### CMP-11 — Minimal chat UI 🔴
*As a user, I can type a question and see a grounded answer, with progress shown.*  **[F4.1][F4.2]**
- Chat screen sends a question and renders the answer.
- A progress indicator shows while the coach works.

### CMP-12 — Ship the slice live + attribution 🔴
*As a stranger, I can use a working, grounded coach on the live URL.*  **[F5.1][F4.5]**
- The end-to-end slice (DB → engine → chat) works on the Vercel URL.
- Required O*NET attribution is visible in the app.

---

## Phase 2 — Coaching capabilities *(the five)*

### CMP-13 — Match me to careers 🔴
*As an explorer, I'm asked about my interests/strengths and get fitting careers with reasons.*  **[F3.1][F2.5]**
- The coach asks clarifying questions when the ask is vague.
- Returns 3+ fitting occupations, each with a cited "why it fits."

### CMP-14 — Explore a career in depth 🔴
*As a user, I can go deep on one occupation.*  **[F3.2]**
- Returns tasks, skills, knowledge, education, pay, and outlook for the occupation, all cited.

### CMP-15 — Careers like this one 🔴
*As a career changer, I start from a job I know and find related careers.*  **[F3.3]**
- Returns related occupations by overlapping skills/tasks, with the overlap explained.

### CMP-16 — Pay scale & comparison 🔴
*As a user, I can see pay/outlook and compare careers.*  **[F3.4]**
- Shows wage ranges + outlook; compares 2+ careers on pay, outlook, and key requirements.

### CMP-17 — Skills & steps to get there 🔴
*As a user, I learn what a target career requires and where my gaps are.*  **[F3.5]**
- Lists required skills/knowledge/education; when the user gave a background, flags likely gaps.

### CMP-18 — Within-session memory 🟡
*As a user, the coach remembers what we've discussed this session.*  **[F2.6]**
- Later answers use earlier context (e.g., interests given) without re-asking.

---

## Phase 3 — Harden & launch polish

### CMP-19 — No-match / out-of-scope handling 🔴
*As a user, off-topic or unknown asks are handled honestly.*  **[F2.4]**
- Out-of-scope or no-match says "I don't have that" and redirects; never fabricates.

### CMP-20 — Accessibility + cross-device pass 🟡
*As any user, the app works with a keyboard, a screen reader, and on my phone.*  **[F5.4]**
- Meets WCAG 2.2 AA basics; responsive; works across major browsers.

### CMP-21 — Empty state + suggested prompts 🟡
*As a first-time user, I know how to start.*  **[F4.4]**
- Inviting empty state with starter prompts, including "I don't know what I want."

### CMP-22 — Citation chips polish 🟡
*As a user, I can clearly see which occupations an answer referenced.*  **[F4.3]**
- Citations render as clear chips/links tied to the answer.

### CMP-23 — Logging & observability 🟢
*As the team, I can see errors and retrieval misses.*  **[F5.3]**
- Server errors and no-match events are logged.

### CMP-24 — O*NET quarterly refresh 🟢
*As the team, I can load a new O*NET release cleanly.*  **[F1.4]**
- Documented process to load the next release and roll back if needed.

### CMP-25 — README + ADR upkeep 🟡
*As a newcomer, I can understand and run the project.*  **[F5.5]**
- `README` with setup/run/deploy; ADR log current; honest "What I did / learned" section.

---

## At a glance

- **MVP = Phases 0–2 plus CMP-19** (one grounded, cited coach doing all five capabilities, live).
- **Fast-follow = the 🟢 items** and the richer comparison/recap/onboarding from the scope doc.
- First working coach is reachable at the end of **Phase 1** (CMP-12).
