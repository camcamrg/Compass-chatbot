# ADR-0009: Wage data from BLS OEWS, bulk-loaded and joined by SOC

- Status: accepted
- Date: 2026-12-21

## Context and problem statement

The product wants "compare pay" and wage context in answers, but **O\*NET contains
no wage data** (confirmed: no wage/salary file in the 31.1 database; O\*NET Online
links out to the Bureau of Labor Statistics). So wages need a separate,
authoritative source, joined to our occupations.

## Decision drivers

- Authoritative, public, free wage data for U.S. occupations.
- Keyed so it can join to our O\*NET occupations.
- Fits the existing architecture: bulk-load into Supabase, no third-party API in
  the request path (ADR-0001).
- Minimal new secrets/accounts.

## Considered options

1. **BLS OEWS national data file**, bulk-loaded and joined to occupations by SOC
   code. Public-domain US-government data, one download, all occupations.
2. **CareerOneStop API** (a DOL service that serves BLS wages by O\*NET code):
   clean JSON, but needs a per-user API token and ~1,000 one-time API calls.
3. **BLS public API** (api.bls.gov): series-ID based, awkward for per-occupation
   bulk wage lookup, rate-limited.

## Decision outcome

Chosen: **Option 1 — BLS OEWS national file.** One file covers every occupation,
no API key, and it bulk-loads like the O\*NET data.

**Join key:** O\*NET-SOC codes (`29-1141.00`) map to BLS SOC codes (`29-1141`) by
taking the first 7 characters. Each O\*NET occupation inherits the wage of its
parent SOC. Only BLS "detailed" rows (`O_GROUP = detailed`) are used.

**How it's obtained:** BLS blocks automated/datacenter downloads, so the file is
downloaded by a human from <https://www.bls.gov/oes/tables.htm> ("National" →
the `oesm<YY>nat.zip`), and the loader reads the national `.xlsx` from a path given
in `BLS_OEWS_FILE`. Wage loading is skipped (not fatal) when that isn't set.

### Consequences

- Good: real, authoritative wages for every occupation; no API key; one file;
  joins cleanly; cached in Postgres so no live dependency per request.
- Good: public domain (US government), so redistribution is fine with attribution.
- Bad / cost: the file is a manual download (BLS blocks bots) and must be
  refreshed ~annually; the loader gains an `.xlsx` parser dependency. Top-coded
  wages (`#` = ≥ $239,200/yr) and suppressed values (`*`) are stored as null.
- Bad / cost: SOC-level wages are an approximation for the finer O\*NET-SOC
  detail (all `29-1141.xx` share the `29-1141` wage).

## Confirmation

- A loaded occupation (e.g. 29-1141.00) returns a numeric annual median wage from
  Supabase; the answer cites the figure as BLS data.
- The retrieval layer reads wages only from Supabase, never a live wage API at
  request time (ADR-0001).

## Attribution

Wage and employment figures come from the U.S. Bureau of Labor Statistics,
Occupational Employment and Wage Statistics (OEWS) program. BLS data is in the
public domain; the product credits BLS as the source.
