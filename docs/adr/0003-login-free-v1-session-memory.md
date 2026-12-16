# ADR-0003: Login-free v1 with session-only memory

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

Compass is a coaching conversation. Coaching benefits from remembering what the
person said earlier. But accounts add friction, a data-protection surface, and
build cost. For v1 we must decide whether users sign in and whether their
conversation persists.

## Decision drivers

- Fastest path to a usable product; lowest friction to try it.
- Minimise personal-data handling and compliance surface for v1.
- Coaching still needs continuity _within_ a conversation.
- The owner explicitly chose a login-free v1.

## Considered options

1. **Login-free, memory only within the active session** (lost on refresh/close).
2. **Accounts + persisted history** (sign in, conversations saved).
3. Anonymous persisted sessions (device/local storage, no account).

## Decision outcome

Chosen: **Option 1 — login-free, session-only memory.**

### Consequences

- Good: no sign-up friction; no stored personal data, so most PII/compliance
  burden disappears for v1 (supports the security posture in the architecture
  doc §6).
- Good: simpler build — no auth, no user tables, no account recovery.
- Bad / cost: nothing is remembered across visits; a refresh loses the thread; no
  cross-device continuity; no per-user analytics. These are accepted for v1.
- Bad / cost: adding accounts later is a real change — retrieval/generation stay
  the same, but auth, an RLS-scoped data client, and storage must be added then
  (would be a new ADR superseding this one).

## Confirmation

- No auth dependency and no user/PII table in the v1 schema.
- Conversation state is held in memory for the active session only; verified by
  the absence of any persistence of user messages.
