-- Compass — Education / preparation via Job Zones (domain model: Occupation
-- needs Education/Training, assigned a Job Zone).
-- O*NET 31.1 "Job Zones.txt" (occupation -> zone 1-5) and "Job Zone Reference.txt"
-- (each zone's typical education, experience, and training). A Job Zone bundles
-- the "how much preparation" answer into one clean 1-5 scale with descriptions.
-- Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006). Loaded by
-- scripts/load-onet.mjs. Run this in the Supabase SQL editor once, then reload.

create table if not exists job_zone_reference (
  job_zone     int primary key,         -- 1-5
  name         text not null,
  experience   text,
  education     text,
  job_training text
);

create table if not exists occupation_job_zone (
  onet_soc_code text primary key references occupation(onet_soc_code) on delete cascade,
  job_zone      int not null references job_zone_reference(job_zone)
);

alter table job_zone_reference enable row level security;
alter table occupation_job_zone enable row level security;
grant all privileges on table job_zone_reference to anon, authenticated, service_role;
grant all privileges on table occupation_job_zone to anon, authenticated, service_role;

notify pgrst, 'reload schema';
