// Load O*NET data into Supabase (ADR-0001, ADR-0008).
//
// Run (after creating the tables with db/migrations/*.sql and filling .env.local):
//
//   npm run load:onet
//
// Downloads the O*NET 31.1 text database once, then loads each table it knows
// about. Idempotent (upserts). Verifies each file's header before loading, so a
// changed release format fails loudly instead of loading garbage.
//
// Source: O*NET 31.1 Database, USDOL/ETA, CC BY 4.0 (see ADR-0006).

import AdmZip from "adm-zip";
import ExcelJS from "exceljs";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DB_URL =
  process.env.ONET_DB_URL?.trim() ||
  "https://www.onetcenter.org/dl_files/database/db_31_1_text.zip";

// Optional path to the BLS OEWS national .xlsx (ADR-0009) for wages.
const BLS_FILE = process.env.BLS_OEWS_FILE?.trim();

const BATCH = 500;

function die(msg) {
  console.error(`\n\u2717 ${msg}\n`);
  process.exit(1);
}

if (!SUPABASE_URL || !SERVICE_KEY) {
  die(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. " +
      "Copy .env.example to .env.local, fill it in, and run `npm run load:onet`.",
  );
}

// Read a tab-delimited O*NET file from the zip, verify its header, and return
// its data rows mapped by `mapRow` (which receives a column accessor).
function parseFile(zip, fileName, expectedCols) {
  const entry = zip
    .getEntries()
    .find((e) => e.entryName.replace(/\\/g, "/").endsWith(fileName));
  if (!entry) die(`Could not find "${fileName}" inside the downloaded zip.`);

  const lines = entry.getData().toString("utf8").split(/\r?\n/).filter((l) => l.length > 0);
  const header = lines[0].split("\t");
  const idx = Object.fromEntries(expectedCols.map((c) => [c, header.indexOf(c)]));
  const missing = expectedCols.filter((c) => idx[c] === -1);
  if (missing.length) {
    die(
      `"${fileName}" has an unexpected format. Missing column(s): ${missing.join(", ")}.\n` +
        `  Header was: ${header.join(" | ")}`,
    );
  }
  const rows = lines.slice(1).map((line) => {
    const cols = line.split("\t");
    return (name) => cols[idx[name]]?.trim();
  });
  return rows;
}

async function upsert(supabase, table, rows, conflict) {
  let done = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    const { error } = await supabase.from(table).upsert(chunk, { onConflict: conflict });
    if (error) {
      if (/does not exist|Could not find the table/i.test(error.message)) {
        die(
          `Table \`${table}\` not found. Run the migrations in db/migrations/ ` +
            `(Supabase SQL editor) first, then re-run this.`,
        );
      }
      die(`Upsert into ${table} failed at row ${i}: ${error.message}`);
    }
    done += chunk.length;
    process.stdout.write(`\r  ${table}: ${done}/${rows.length}`);
  }
  console.log(`\n  \u2713 ${table}: ${done}`);
}

async function main() {
  console.log(`\u2192 Downloading O*NET database:\n  ${DB_URL}`);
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
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  let occupationCodes = [];

  // Occupations
  {
    const rows = parseFile(zip, "Occupation Data.txt", ["O*NET-SOC Code", "Title", "Description"])
      .map((c) => ({
        onet_soc_code: c("O*NET-SOC Code"),
        title: c("Title"),
        description: c("Description"),
      }))
      .filter((r) => r.onet_soc_code && r.title);
    console.log(`\u2192 Occupations: ${rows.length}`);
    await upsert(supabase, "occupation", rows, "onet_soc_code");
    occupationCodes = rows.map((r) => r.onet_soc_code);
  }

  // Tasks (day-to-day)
  {
    const rows = parseFile(zip, "Task Statements.txt", ["O*NET-SOC Code", "Task ID", "Task", "Task Type"])
      .map((c) => ({
        task_id: Number.parseInt(c("Task ID"), 10),
        onet_soc_code: c("O*NET-SOC Code"),
        task: c("Task"),
        task_type: c("Task Type") || null,
      }))
      .filter((r) => Number.isFinite(r.task_id) && r.onet_soc_code && r.task);
    console.log(`\u2192 Tasks: ${rows.length}`);
    await upsert(supabase, "task", rows, "task_id");
  }

  // Skills (Essential Skills — one row per skill, pivoting the IM/LV scale rows)
  {
    const byKey = new Map();
    const notRelevant = new Set();
    for (const c of parseFile(zip, "Essential Skills.txt", [
      "O*NET-SOC Code", "Element ID", "Element Name", "Scale ID", "Data Value",
      "Recommend Suppress", "Not Relevant",
    ])) {
      const soc = c("O*NET-SOC Code");
      const elementId = c("Element ID");
      if (!soc || !elementId) continue;
      if (c("Recommend Suppress") === "Y") continue;

      const key = `${soc}|${elementId}`;
      if (c("Not Relevant") === "Y") notRelevant.add(key);

      let rec = byKey.get(key);
      if (!rec) {
        rec = {
          onet_soc_code: soc,
          element_id: elementId,
          element_name: c("Element Name"),
          importance: null,
          level: null,
        };
        byKey.set(key, rec);
      }
      const value = Number.parseFloat(c("Data Value"));
      if (c("Scale ID") === "IM") rec.importance = Number.isFinite(value) ? value : null;
      else if (c("Scale ID") === "LV") rec.level = Number.isFinite(value) ? value : null;
    }
    const rows = [...byKey.entries()]
      .filter(([key, r]) => !notRelevant.has(key) && r.importance !== null)
      .map(([, r]) => r);
    console.log(`\u2192 Skills: ${rows.length}`);
    await upsert(supabase, "occupation_skill", rows, "onet_soc_code,element_id");
  }

  // Interests (RIASEC occupational-interest scores — OI scale only)
  {
    const rows = parseFile(zip, "Career Interest Types.txt", [
      "O*NET-SOC Code", "Element Name", "Scale ID", "Data Value",
    ])
      .filter((c) => c("Scale ID") === "OI")
      .map((c) => ({
        onet_soc_code: c("O*NET-SOC Code"),
        interest_type: c("Element Name"),
        score: Number.parseFloat(c("Data Value")),
      }))
      .filter((r) => r.onet_soc_code && r.interest_type && Number.isFinite(r.score));
    console.log(`\u2192 Interests: ${rows.length}`);
    await upsert(supabase, "occupation_interest", rows, "onet_soc_code,interest_type");
  }

  // Knowledge (importance-ranked, pivot IM/LV — same shape as skills)
  {
    const byKey = new Map();
    const notRelevant = new Set();
    for (const c of parseFile(zip, "Knowledge.txt", [
      "O*NET-SOC Code", "Element ID", "Element Name", "Scale ID", "Data Value",
      "Recommend Suppress", "Not Relevant",
    ])) {
      const soc = c("O*NET-SOC Code");
      const elementId = c("Element ID");
      if (!soc || !elementId) continue;
      if (c("Recommend Suppress") === "Y") continue;

      const key = `${soc}|${elementId}`;
      if (c("Not Relevant") === "Y") notRelevant.add(key);

      let rec = byKey.get(key);
      if (!rec) {
        rec = { onet_soc_code: soc, element_id: elementId, element_name: c("Element Name"), importance: null, level: null };
        byKey.set(key, rec);
      }
      const value = Number.parseFloat(c("Data Value"));
      if (c("Scale ID") === "IM") rec.importance = Number.isFinite(value) ? value : null;
      else if (c("Scale ID") === "LV") rec.level = Number.isFinite(value) ? value : null;
    }
    const rows = [...byKey.entries()]
      .filter(([key, r]) => !notRelevant.has(key) && r.importance !== null)
      .map(([, r]) => r);
    console.log(`\u2192 Knowledge: ${rows.length}`);
    await upsert(supabase, "occupation_knowledge", rows, "onet_soc_code,element_id");
  }

  // Job Zone reference (5 rows) — must load before occupation_job_zone (FK)
  {
    const rows = parseFile(zip, "Job Zone Reference.txt", [
      "Job Zone", "Name", "Experience", "Education", "Job Training",
    ])
      .map((c) => ({
        job_zone: Number.parseInt(c("Job Zone"), 10),
        name: c("Name"),
        experience: c("Experience") || null,
        education: c("Education") || null,
        job_training: c("Job Training") || null,
      }))
      .filter((r) => Number.isFinite(r.job_zone) && r.name);
    console.log(`\u2192 Job zone reference: ${rows.length}`);
    await upsert(supabase, "job_zone_reference", rows, "job_zone");
  }

  // Occupation -> Job Zone
  {
    const rows = parseFile(zip, "Job Zones.txt", ["O*NET-SOC Code", "Job Zone"])
      .map((c) => ({
        onet_soc_code: c("O*NET-SOC Code"),
        job_zone: Number.parseInt(c("Job Zone"), 10),
      }))
      .filter((r) => r.onet_soc_code && Number.isFinite(r.job_zone));
    console.log(`\u2192 Job zones: ${rows.length}`);
    await upsert(supabase, "occupation_job_zone", rows, "onet_soc_code");
  }

  // Wages (BLS OEWS) — optional; needs the national .xlsx (ADR-0009). Joined to
  // occupations by SOC code (first 7 chars of the O*NET-SOC code).
  if (!BLS_FILE) {
    console.log(
      "\u2192 Wages: skipped (set BLS_OEWS_FILE to the BLS OEWS national .xlsx to load wages)",
    );
  } else {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(BLS_FILE);
    const ws = wb.worksheets[0];
    if (!ws) die(`BLS file ${BLS_FILE} has no worksheet.`);

    // Find the header row (scan the first few rows for OCC_CODE), map columns.
    let headerIdx = 0;
    let col = {};
    for (let i = 1; i <= 5; i += 1) {
      const map = {};
      ws.getRow(i).values.forEach((v, idx) => {
        if (typeof v === "string") map[v.trim().toUpperCase()] = idx;
      });
      if (map.OCC_CODE) {
        headerIdx = i;
        col = map;
        break;
      }
    }
    if (!headerIdx) die(`BLS file ${BLS_FILE}: could not find an OCC_CODE header row.`);
    const need = ["OCC_CODE", "O_GROUP", "A_MEDIAN", "A_MEAN", "H_MEDIAN", "H_MEAN"];
    const missingCols = need.filter((n) => !col[n]);
    if (missingCols.length) die(`BLS file missing column(s): ${missingCols.join(", ")}.`);

    const num = (v) => {
      if (typeof v === "number") return Number.isFinite(v) ? v : null;
      const n = Number.parseFloat(String(v ?? "").replace(/,/g, ""));
      return Number.isFinite(n) ? n : null;
    };
    const cell = (row, name) => row.getCell(col[name]).value;

    const socToWage = new Map();
    ws.eachRow((row, idx) => {
      if (idx <= headerIdx) return;
      if (String(cell(row, "O_GROUP") ?? "").toLowerCase() !== "detailed") return;
      const occ = String(cell(row, "OCC_CODE") ?? "").trim();
      if (!occ) return;
      socToWage.set(occ, {
        annual_median: num(cell(row, "A_MEDIAN")),
        annual_mean: num(cell(row, "A_MEAN")),
        hourly_median: num(cell(row, "H_MEDIAN")),
        hourly_mean: num(cell(row, "H_MEAN")),
      });
    });

    const rows = occupationCodes
      .map((code) => {
        const soc = code.slice(0, 7);
        const w = socToWage.get(soc);
        return w ? { onet_soc_code: code, soc_code: soc, ...w } : null;
      })
      .filter(Boolean);
    console.log(`\u2192 Wages: ${rows.length} occupations (from ${socToWage.size} SOC wage rows)`);
    await upsert(supabase, "occupation_wage", rows, "onet_soc_code");
  }

  console.log("\n\u2713 Done.");
}

main().catch((e) => die(e.message ?? String(e)));
