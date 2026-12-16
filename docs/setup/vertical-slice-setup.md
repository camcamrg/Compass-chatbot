# Go live — vertical slice setup

This gets the first **real, grounded, cited** answer working on your machine. You
create two free accounts, paste four values into a file, and run two commands.
Takes about 15 minutes.

---

## 1. Supabase (the database)

1. Go to [supabase.com](https://supabase.com) → sign in → **New project**.
   Give it a name (e.g. `compass`), set a database password, pick a region.
2. When it finishes building, open **Project Settings → API**. You'll copy three
   values in step 3:
   - **Project URL**
   - **anon public** key
   - **service_role** key (secret — this one is powerful; never share it)
3. Create the table: open the **SQL Editor**, click **New query**, paste the
   entire contents of [`db/migrations/0001_occupation.sql`](../../db/migrations/0001_occupation.sql),
   and click **Run**. You should see "Success".

## 2. OpenRouter (the AI gateway)

1. Go to [openrouter.ai](https://openrouter.ai) → sign in.
2. Add a little credit (a few dollars is plenty for testing) under **Credits**.
3. Open **Keys** → **Create key** → copy it.
4. (Optional) Browse [openrouter.ai/models](https://openrouter.ai/models) and pick
   a model slug if you want something other than the default
   `anthropic/claude-3.5-haiku`.

## 3. Fill in your secrets

In the project folder, copy the template and open the copy:

```bash
cp .env.example .env.local
```

Fill `.env.local` with the values from steps 1–2:

```
NEXT_PUBLIC_SUPABASE_URL=...        # Supabase Project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=...   # Supabase anon public key
SUPABASE_SERVICE_ROLE_KEY=...       # Supabase service_role key
OPENROUTER_API_KEY=...              # OpenRouter key
# OPENROUTER_MODEL=anthropic/claude-3.5-haiku   # optional
```

`.env.local` is git-ignored — your secrets never get committed.

## 4. Load the O*NET data

```bash
npm run load:onet
```

This downloads the O*NET 31.1 database and loads ~900 occupations (title +
description) into your Supabase table. You should see `✓ Loaded … occupations`.

> If it says the table doesn't exist, you missed step 1.3 (the SQL).
> If the download 404s, O*NET may have changed the URL — find the current text
> zip at [onetcenter.org/database.html](https://www.onetcenter.org/database.html)
> and set `ONET_DB_URL` in `.env.local`.

## 5. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), click a starter card or type
a question like **"What does a registered nurse do?"**, and send. You'll get an
answer grounded in O*NET with a citation chip (the O*NET-SOC code) you can click
through to the source.

---

## What works in this slice

- "Explore a career" questions answered from O*NET **Occupation Data** (title +
  description), grounded and cited.
- If nothing matches, Compass says so instead of making something up.

## What's next (later slices)

- Add Skills, Tasks, and Wages tables for deeper answers and the other
  capabilities (find-my-fit, compare pay, requirements, career plan).
- Better retrieval (semantic search) for vaguer questions.
- Deploy to Vercel (set the same environment variables in the Vercel dashboard).

## Smoke test (optional)

After loading, in the Supabase SQL editor:

```sql
select onet_soc_code, title from occupation where onet_soc_code = '15-1252.00';
-- expect: 15-1252.00 | Software Developers (or similar)
select count(*) from occupation;   -- expect ~900+
```
