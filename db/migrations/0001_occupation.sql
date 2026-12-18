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

-- Security: enable Row Level Security so the public (anon) API cannot read or
-- write this table. The app touches `occupation` only server-side with the
-- service-role key, which BYPASSES RLS — so this costs the app nothing. No
-- policies = no anon/public access, which is what we want (presentation never
-- hits the DB directly — ADR-0003, CLAUDE.md layering). Add policies later only
-- if a signed-in client ever needs to read this table directly.
alter table occupation enable row level security;

-- Grant table access to the API roles. The loader and app use the service role;
-- RLS above still blocks anon/authenticated at the row level (no policy), so this
-- does not expose the table publicly. (Some projects don't auto-grant, so we are
-- explicit here to keep this migration reproducible.)
grant all privileges on table occupation to anon, authenticated, service_role;
