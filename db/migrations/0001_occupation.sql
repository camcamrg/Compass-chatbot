-- Compass — vertical slice schema (ADR-0008)
-- O*NET 31.1 Occupation Data: one row per occupation (SOC code, title, description).
-- Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006). Loaded by
-- scripts/load-onet.mjs. Run this in the Supabase SQL editor (or psql) once.

create extension if not exists pg_trgm;

create table if not exists occupation (
  onet_soc_code text primary key,
  title         text not null,
  description   text not null,
  updated_at    timestamptz not null default now()
);

-- Full-text search over title + description (weighted: title matters more).
alter table occupation
  add column if not exists search_tsv tsvector
  generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B')
  ) stored;

create index if not exists occupation_search_idx on occupation using gin (search_tsv);

-- Trigram index for fuzzy title matching (typos, partial titles).
create index if not exists occupation_title_trgm_idx
  on occupation using gin (title gin_trgm_ops);

-- v1 is login-free and reads only (ADR-0003). The app reads occupation through
-- the server-side service-role client; no row-level user data lives here, so no
-- RLS policy is required for this table in the slice. Revisit when auth is added.
