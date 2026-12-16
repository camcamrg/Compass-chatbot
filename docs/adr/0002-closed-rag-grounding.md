# ADR-0002: Ground answers with Closed RAG (retrieve → generate → cite)

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

The product promise is trustworthy career guidance from a known source. An LLM
left to answer from its own weights will produce plausible but unsourced and
sometimes wrong claims about occupations, pay, and requirements. We need answers
that come **only** from O\*NET and that name the occupation(s) they rest on.

## Decision drivers

- No hallucinated facts; every claim traces to O\*NET.
- Answers must cite the occupation(s) used.
- Out-of-scope and no-match must be handled honestly, not faked.
- This is also the Week-7 class pattern (a Closed-RAG app), which we are
  deliberately following.

## Considered options

1. **Closed RAG:** retrieve grounded O\*NET records first, then have the LLM
   phrase an answer using only those records, and cite them.
2. **Open-ended LLM** with a system prompt asking it to "use O\*NET knowledge."
3. **Fine-tune / embed O\*NET into a model** and answer from the model.

## Decision outcome

Chosen: **Option 1 — Closed RAG.**

Grounding is enforced by construction: generation is a single, isolated step that
is fed only retrieved records. The model is a phrasing layer, never the source of
facts, and never touches the database.

### Consequences

- Good: answers are auditable and citable; no-match is detectable (retrieval
  returns nothing) and can be handled gracefully.
- Good: swapping the model (ADR-0004) does not change what facts are available.
- Bad / cost: answer quality is capped by retrieval quality — bad retrieval =
  bad or empty answers, so the `onet` layer must be good. Prompt construction
  must strictly forbid outside knowledge, and that boundary needs testing.
- Bad / cost: more moving parts than just calling a model.

## Confirmation

- Behavioural tests (Gherkin, per `bdd-comprehensive-testing`): a known
  occupation returns a cited answer; an out-of-scope question returns a graceful
  "can't answer from O\*NET" response; a no-match returns no fabricated facts.
- Review check: the generation call receives retrieved records and is the only
  place the LLM is invoked.
