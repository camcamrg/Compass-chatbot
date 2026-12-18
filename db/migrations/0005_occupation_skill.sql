-- Compass — Skills (domain model: Occupation "requires" Skill, rated)
-- O*NET 31.1 "Essential Skills.txt": each occupation's skills, each rated for
-- Importance (IM, 1-5) and Level (LV, 0-7). Importance is what ranks "top skills"
-- and drives "what to list on an application".
-- Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006). Loaded by
-- scripts/load-onet.mjs (pivots the IM/LV rows into one row per skill).
-- Run this in the Supabase SQL editor once, then reload.

create table if not exists occupation_skill (
  onet_soc_code text not null references occupation(onet_soc_code) on delete cascade,
  element_id    text not null,
  element_name  text not null,
  importance    numeric,  -- IM scale, 1-5
  level         numeric,  -- LV scale, 0-7
  primary key (onet_soc_code, element_id)
);

create index if not exists occupation_skill_soc_idx on occupation_skill(onet_soc_code);
-- Fast "top skills by importance" per occupation.
create index if not exists occupation_skill_importance_idx
  on occupation_skill(onet_soc_code, importance desc);

alter table occupation_skill enable row level security;
grant all privileges on table occupation_skill to anon, authenticated, service_role;
