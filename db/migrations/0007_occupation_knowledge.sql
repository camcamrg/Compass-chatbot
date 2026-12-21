-- Compass — Knowledge (domain model: Occupation requires Knowledge, rated)
-- O*NET 31.1 "Knowledge.txt": each occupation's knowledge areas, rated for
-- Importance (IM, 1-5) and Level (LV, 0-7). Same shape as Essential Skills.
-- Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006). Loaded by
-- scripts/load-onet.mjs. Run this in the Supabase SQL editor once, then reload.

create table if not exists occupation_knowledge (
  onet_soc_code text not null references occupation(onet_soc_code) on delete cascade,
  element_id    text not null,
  element_name  text not null,
  importance    numeric,  -- IM scale, 1-5
  level         numeric,  -- LV scale, 0-7
  primary key (onet_soc_code, element_id)
);

create index if not exists occupation_knowledge_importance_idx
  on occupation_knowledge(onet_soc_code, importance desc);

alter table occupation_knowledge enable row level security;
grant all privileges on table occupation_knowledge to anon, authenticated, service_role;

notify pgrst, 'reload schema';
