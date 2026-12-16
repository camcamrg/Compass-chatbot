# Epics & Features — Compass

> Status: **Draft for review** · Date: 2026-12-16 · Owner: Cameron
> Part 3 of the product spec. Builds on [01-mvp-vision.md](01-mvp-vision.md) and
> [02-mvp-scope.md](02-mvp-scope.md). Repo: https://github.com/camcamrg/Compass-chatbot
>
> Five epics. E1–E2 are the foundation, E3 is the user-facing value, E4 is the face of it,
> E5 ships it. The five coaching capabilities live in E3.

---

## E1 — O*NET Knowledge Base  *(data foundation)*

The trusted data every answer stands on.

- **F1.1** Load O*NET 31.1 into Supabase Postgres (occupations + core descriptors).
- **F1.2** Modeled schema keyed on the **O*NET-SOC code**, joining skills, knowledge,
  abilities, tasks, interests, education/job zones, and wages/outlook.
- **F1.3** Retrieval support: text search + indexes on occupation titles, descriptions,
  skills, and tasks.
- **F1.4** Repeatable load/refresh process for each quarterly O*NET release (versioned).
- **F1.5** Store O*NET version on the data so answers can cite the exact release.

## E2 — Grounded Conversation Engine  *(Closed RAG, service layer)*

Turns a question into a grounded, cited answer — server-side.

- **F2.1** Server-side model gateway via **OpenRouter**; API keys never reach the browser.
- **F2.2** Retrieve the relevant O*NET records at question time (the "R" in RAG).
- **F2.3** Ground the answer in retrieved records and **cite the occupation(s)** used.
- **F2.4** Graceful **no-match / out-of-scope** handling — says "I don't have that," never invents.
- **F2.5** Coaching behavior: ask **clarifying questions** when the ask is vague, before answering.
- **F2.6** **Within-session memory** so the coach remembers context across the conversation.

## E3 — Coaching Capabilities  *(the five, all grounded + cited)*

- **F3.1 Match me to careers** — elicit interests/strengths/likes-dislikes → fitting occupations + why.
- **F3.2 Explore a career in depth** — tasks, skills, knowledge, education, pay, outlook for one occupation.
- **F3.3 Careers like this one** — related occupations by overlapping skills/tasks.
- **F3.4 Pay scale & comparison** — wage ranges + outlook; compare 2+ careers side by side.
- **F3.5 Skills & steps to get there** — what a target career requires; gaps vs. the user's background.

## E4 — Conversational UI  *(presentation layer)*

The coach people actually talk to.

- **F4.1** Chat screen in **Next.js + Material UI**: responsive, keyboard-accessible, WCAG AA.
- **F4.2** Progress indicator while the coach works (it "shows it's thinking").
- **F4.3** Readable answers with **citation chips** showing the referenced occupation(s).
- **F4.4** Inviting empty state with suggested starting prompts ("I don't know what I want…").
- **F4.5** O*NET **attribution** in an About/footer.

## E5 — Launch & Operate

- **F5.1** Deploy to **Vercel**, auto-building from the GitHub repo (CI/CD).
- **F5.2** Secrets/env management (OpenRouter + Supabase keys server-side only).
- **F5.3** Basic logging/observability for errors and retrieval misses.
- **F5.4** Accessibility + cross-browser/device pass.
- **F5.5** `README`, `CLAUDE.md`, and `docs/adr` decision log kept current.

---

## Build order (how we'll sequence it)

1. **E1** — stand up the knowledge base (nothing works without grounded data).
2. **E2** — the Closed RAG engine, proven with one simple capability end to end.
3. **E4 (minimal)** — a basic chat screen to talk to the engine.
4. **E3** — layer in the five capabilities one at a time.
5. **E5** — harden, make accessible, and ship live.

(Vertical slice first: get *one* grounded, cited answer flowing from Supabase → engine →
screen → Vercel before building breadth.)
