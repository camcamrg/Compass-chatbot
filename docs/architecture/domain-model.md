# Compass — Career Domain Model

_Living document · Last updated: 2026-12-18 · Co-designed with the owner_

This is the conceptual model of the career domain Compass reasons about — the
**concepts** and how they **relate** — grounded in the structure of the U.S.
Department of Labor **O\*NET** Content Model. It is the map we use to decide which
data to load next and how each coaching feature works. It is not the database
schema (that lives in `db/migrations/`), but the schema grows from it, and each
implementing change gets its own ADR.

---

## 1. The center: Occupation

Everything hangs off one hub: an **Occupation** — a single job, identified by its
O\*NET-SOC code (e.g. `29-1141.00` = Registered Nurses). Today the app loads just
the occupation's identity (code, title, description); the rest of this model is
what we layer on next.

Each connection below exists for a reason, and those reasons line up with the
coaching features.

| Group | Concepts | Why (feature) |
|---|---|---|
| **What you do** | Tasks, Work Activities | "Job day-to-day" |
| **What it needs** | Skills, Knowledge, Abilities, Education/Training, Job Zone | "Required education/skills", "what to list" |
| **Who fits** | Interests (RIASEC), Work Values | "Figure out suitable careers" |
| **Rewards** | Wages & Outlook | "Compare pay" |
| **Neighbors** | Related Occupations | "Recommend jobs" |

### The quiet hero: ratings

Most "what it needs" connections are not just links — they carry a **rating**:

- **Importance** — how central it is to the job (e.g. for a nurse, "helping
  others" scores very high)
- **Level** — how much is expected (depth/proficiency)

These two numbers power the smart features. "What skills should I put on my
application?" is really _"the occupation's highest-**importance** skills that the
Seeker also has."_ Skill gaps compare the required **level** to the Seeker's.

---

## 2. The Seeker (session-only)

A career coach needs a little picture of the **person**, or half the features
can't work. The Seeker has:

- **Interests** and **Work Values** (what they enjoy / care about)
- **Skills they already have** and their **Abilities** (aptitudes)
- **Education / background**
- A **goal** — the occupation they're exploring or targeting

Per [ADR-0003](../adr/0003-login-free-v1-session-memory.md), v1 is login-free, so
the Seeker lives **only inside the active conversation** — nothing is stored
across visits. Persisting it later would be a new ADR.

---

## 3. The connectors (where the features come from)

Three computed relationships bridge the Seeker and Occupations. These are derived
on the fly, not stored.

| Connector | How it's computed | Powers |
|---|---|---|
| **Fit** | Weighted blend of the Seeker's profile vs. the occupation's profile | Figure out suitable careers |
| **Gap** | Occupation's required skills **−** the Seeker's held skills (by importance & level) | Skill gaps · what to list · courses (later) |
| **Pay compare** | Wages & outlook compared across occupations | Compare pay |

### Fit — the weighting (a deliberate design choice)

Interest alone doesn't mean you're suited to something, so Fit is a **blend**:

| Signal | Weight | Meaning |
|---|---|---|
| **Interests** (RIASEC) | heavy | what you enjoy |
| **Skills** | heavy | what you can do (learned) |
| **Abilities** | medium | what you're naturally suited to ("naturally geared") |
| **Work Values** | light (tiebreaker) | what matters to you |

O\*NET deliberately separates **Skills** (learned proficiencies) from
**Abilities** (natural aptitudes) — which is exactly the "liking ≠ being geared
toward it" distinction this weighting is built around.

---

## 4. The model, visually

### O\*NET occupational data

```mermaid
erDiagram
    OCCUPATION {
        text onet_soc_code PK
        text title
        text description
    }
    OCCUPATION ||--o{ TASK : "performs"
    OCCUPATION }o--o{ WORK_ACTIVITY : "involves (importance, level)"
    OCCUPATION }o--o{ SKILL : "requires (importance, level)"
    OCCUPATION }o--o{ KNOWLEDGE : "requires (importance, level)"
    OCCUPATION }o--o{ ABILITY : "requires (importance, level)"
    OCCUPATION }o--o{ INTEREST : "aligns with (RIASEC)"
    OCCUPATION }o--o{ WORK_VALUE : "reflects (extent)"
    OCCUPATION }o--|| JOB_ZONE : "assigned (1-5)"
    OCCUPATION ||--o| EDUCATION_TRAINING : "needs"
    OCCUPATION ||--o| WAGES_OUTLOOK : "has (BLS)"
    OCCUPATION }o--o{ OCCUPATION : "related to"
    WORK_ACTIVITY ||--o{ WORK_ACTIVITY : "general to detailed"
```

### Coaching layer: Seeker + connectors → features

```mermaid
flowchart LR
    Seeker["Seeker<br/>(session-only)<br/>interests · skills · abilities<br/>background · goal"]
    Occ["Occupation<br/>(+ its O*NET data)"]

    Seeker --> Fit{{"Fit<br/>weighted blend"}}
    Occ --> Fit
    Fit --> F1["Suitable careers"]

    Seeker --> Gap{{"Skill Gap"}}
    Occ --> Gap
    Gap --> F2["Skill gaps · what to list"]

    Occ --> Pay{{"Pay compare"}}
    Pay --> F3["Compare pay"]

    Occ --> Rel["Related occupations"]
    Rel --> F4["Recommend jobs"]
```

---

## 5. Parked: Courses

"Recommend courses" is a feature we want, but **O\*NET has no course catalog** — it
describes the skills/education a job needs, not where to learn them. So a
**Course / Learning Resource** concept would come from a _separate_ data source
(like a course provider), the same way live job postings would. It's parked here
on purpose so we don't lose it, and so the Gap connector is already shaped to feed
it later (a gap is a list of skills to learn → courses that teach them).

---

## 6. From model to build

What this model implies for the work ahead:

- **Loaded now:** Occupation identity (code, title, description).
- **Next tables** (each its own migration + ADR): Tasks, then Skills, Knowledge,
  Abilities, Work Activities, Interests, Work Values, Education/Job Zone, Wages.
- **The rating pattern** becomes a junction table per descriptor, e.g.
  `occupation_skill(onet_soc_code, skill_id, importance, level)`. That junction is
  what the Gap and "what to list" features read.
- **Retrieval** grows with the tables: today it ranks occupations by text; adding
  Interests/Skills/Abilities lets Fit rank by profile match (and is where
  embeddings may come in — a future ADR).
- **The Seeker** is built up through the conversation (no storage): the coach asks
  about interests/skills as needed and holds them for the session.

---

## 7. Source & caveats

- Structure follows the **O\*NET Content Model** (USDOL/ETA). Exact variables and
  rating scales (e.g. the sets of Skills, Knowledge areas, Abilities; the RIASEC
  interest types; importance/level scales) are confirmed against the O\*NET data
  files when each table is loaded — treat specifics here as `documented`, not yet
  `proven` in our database.
- Fit weights are a starting design, not tuned; they'll be validated against real
  answers once the profile tables are loaded.

## Attribution

This model is derived from the structure of the O\*NET Database by the U.S.
Department of Labor, Employment and Training Administration (USDOL/ETA), used
under the CC BY 4.0 license. O\*NET® is a trademark of USDOL/ETA.
