-- Compass — Interests / RIASEC (domain model: Occupation "aligns with" Interests)
-- O*NET 31.1 "Career Interest Types.txt": each occupation's score (OI scale, 1-7)
-- on the six RIASEC interest types. Powers "what careers fit someone who likes X".
-- Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006). Loaded by
-- scripts/load-onet.mjs. Run this in the Supabase SQL editor once, then reload.

create table if not exists occupation_interest (
  onet_soc_code text not null references occupation(onet_soc_code) on delete cascade,
  interest_type text not null,  -- Realistic / Investigative / Artistic / Social / Enterprising / Conventional
  score         numeric not null,  -- OI scale, 1-7 (higher = stronger alignment)
  primary key (onet_soc_code, interest_type)
);

create index if not exists occupation_interest_type_idx
  on occupation_interest(interest_type, score desc);

alter table occupation_interest enable row level security;
grant all privileges on table occupation_interest to anon, authenticated, service_role;

-- Rank occupations by how strongly they align with the given interest type(s).
create or replace function occupations_by_interest(types text[], max_results int default 3)
returns table (onet_soc_code text, title text, description text)
language sql
stable
as $$
  select o.onet_soc_code, o.title, o.description
  from occupation o
  join occupation_interest oi
    on oi.onet_soc_code = o.onet_soc_code and oi.interest_type = any(types)
  group by o.onet_soc_code, o.title, o.description
  order by sum(oi.score) desc, o.onet_soc_code
  limit max_results;
$$;

grant execute on function occupations_by_interest(text[], int) to anon, authenticated, service_role;

notify pgrst, 'reload schema';
