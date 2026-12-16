// Load O*NET Occupation Data into Supabase (ADR-0001, ADR-0008).
//
// Run (after creating the table with db/migrations/0001_occupation.sql and
// filling .env.local):
//
//   npm run load:onet
//
// It downloads the O*NET 31.1 text database, extracts "Occupation Data.txt",
// verifies the header, and upserts rows via the service-role key. Idempotent.
//
// Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006).

import AdmZip from "adm-zip";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DB_URL =
  process.env.ONET_DB_URL?.trim() ||
  "https://www.onetcenter.org/dl_files/database/db_31_1_text.zip";

const EXPECTED = ["O*NET-SOC Code", "Title", "Description"];
const BATCH = 500;

function die(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

if (!SUPABASE_URL || !SERVICE_KEY) {
  die(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. " +
      "Copy .env.example to .env.local, fill it in, and run `npm run load:onet`.",
  );
}

async function main() {
  console.log(`→ Downloading O*NET database:\n  ${DB_URL}`);
  const res = await fetch(DB_URL);
  if (!res.ok) {
    die(
      `Download failed (HTTP ${res.status}). The release URL may have changed — ` +
        `check https://www.onetcenter.org/database.html and set ONET_DB_URL.`,
    );
  }
  const buf = Buffer.from(await res.arrayBuffer());
  console.log(`  got ${(buf.length / 1e6).toFixed(1)} MB`);

  const zip = new AdmZip(buf);
  const entry = zip
    .getEntries()
    .find((e) => e.entryName.replace(/\\/g, "/").endsWith("Occupation Data.txt"));
  if (!entry) die('Could not find "Occupation Data.txt" inside the downloaded zip.');

  const text = entry.getData().toString("utf8");
  const lines = text.split(/\r?\n/).filter((l) => l.length > 0);
  const header = lines[0].split("\t");

  // Verify the header (fail loudly rather than load garbage — ADR-0001).
  const idx = Object.fromEntries(EXPECTED.map((c) => [c, header.indexOf(c)]));
  const missing = EXPECTED.filter((c) => idx[c] === -1);
  if (missing.length) {
    die(
      `Unexpected file format. Missing column(s): ${missing.join(", ")}.\n` +
        `  Header was: ${header.join(" | ")}`,
    );
  }

  const rows = lines.slice(1).map((line) => {
    const cols = line.split("\t");
    return {
      onet_soc_code: cols[idx["O*NET-SOC Code"]]?.trim(),
      title: cols[idx["Title"]]?.trim(),
      description: cols[idx["Description"]]?.trim(),
    };
  }).filter((r) => r.onet_soc_code && r.title);

  console.log(`→ Parsed ${rows.length} occupations. Upserting to Supabase…`);

  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false },
  });

  let done = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    const { error } = await supabase
      .from("occupation")
      .upsert(chunk, { onConflict: "onet_soc_code" });
    if (error) {
      if (/relation .*occupation.* does not exist|Could not find the table/i.test(error.message)) {
        die(
          "Table `occupation` not found. Run db/migrations/0001_occupation.sql " +
            "in the Supabase SQL editor first, then re-run this.",
        );
      }
      die(`Upsert failed at row ${i}: ${error.message}`);
    }
    done += chunk.length;
    process.stdout.write(`\r  ${done}/${rows.length}`);
  }

  console.log(`\n✓ Loaded ${done} occupations into Supabase.`);
}

main().catch((e) => die(e.message ?? String(e)));
