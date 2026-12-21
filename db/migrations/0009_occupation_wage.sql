-- Compass — Wages from BLS OEWS (domain model: Occupation has Wages & Outlook).
-- NOT in O*NET (ADR-0009): wages come from the U.S. Bureau of Labor Statistics,
-- Occupational Employment and Wage Statistics (OEWS). Joined to occupations by
-- SOC code (the first 7 chars of the O*NET-SOC code). Loaded by
-- scripts/load-onet.mjs from the BLS national .xlsx (BLS_OEWS_FILE).
-- Run this in the Supabase SQL editor once, then reload.

create table if not exists occupation_wage (
  onet_soc_code text primary key references occupation(onet_soc_code) on delete cascade,
  soc_code      text not null,
  annual_median numeric,
  annual_mean   numeric,
  hourly_median numeric,
  hourly_mean   numeric,
  source        text not null default 'BLS OEWS',
  updated_at    timestamptz not null default now()
);

create index if not exists occupation_wage_soc_idx on occupation_wage(soc_code);

alter table occupation_wage enable row level security;
grant all privileges on table occupation_wage to anon, authenticated, service_role;

notify pgrst, 'reload schema';
