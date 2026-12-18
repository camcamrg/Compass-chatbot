-- Compass — Tasks (domain model: Occupation "performs" Tasks)
-- O*NET 31.1 "Task Statements.txt": the day-to-day work of each occupation.
-- Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006). Loaded by
-- scripts/load-onet.mjs. Run this in the Supabase SQL editor once, then reload.

create table if not exists task (
  task_id       integer primary key,
  onet_soc_code text not null references occupation(onet_soc_code) on delete cascade,
  task          text not null,
  task_type     text,  -- 'Core' or 'Supplemental'
  updated_at    timestamptz not null default now()
);

create index if not exists task_soc_idx on task(onet_soc_code);

-- Same security posture as occupation (ADR-0003): server-side service role only.
alter table task enable row level security;
grant all privileges on table task to anon, authenticated, service_role;
