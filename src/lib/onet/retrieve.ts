import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { isFitQuery, interestTypesFromQuery } from "./interest";

/** A rated O*NET descriptor (skill or knowledge area) with its ratings. */
export interface OccupationSkill {
  name: string;
  importance: number | null; // IM scale, 1-5
  level: number | null; // LV scale, 0-7
}

/** The typical preparation (education/experience/training) for an occupation. */
export interface JobZone {
  zone: number; // 1-5
  name: string;
  education: string | null;
  experience: string | null;
  training: string | null;
}

/** Wage figures (BLS OEWS, ADR-0009). Nulls where BLS suppressed/top-coded. */
export interface Wage {
  annualMedian: number | null;
  annualMean: number | null;
  hourlyMedian: number | null;
  hourlyMean: number | null;
}

/** A grounded O*NET occupation record. */
export interface Occupation {
  onetSocCode: string;
  title: string;
  description: string;
  /** A sample of the occupation's tasks (Core first), when the task table is loaded. */
  tasks?: string[];
  /** Top skills by importance, when the occupation_skill table is loaded. */
  skills?: OccupationSkill[];
  /** Top knowledge areas by importance, when the occupation_knowledge table is loaded. */
  knowledge?: OccupationSkill[];
  /** Typical preparation, when the job-zone tables are loaded. */
  jobZone?: JobZone;
  /** BLS wage figures, when the occupation_wage table is loaded. */
  wage?: Wage;
}

interface OccupationRow {
  onet_soc_code: string;
  title: string;
  description: string;
}

const TASKS_PER_OCCUPATION = 8;
const SKILLS_PER_OCCUPATION = 8;
const KNOWLEDGE_PER_OCCUPATION = 6;

function toOccupation(r: OccupationRow): Occupation {
  return { onetSocCode: r.onet_soc_code, title: r.title, description: r.description };
}

/**
 * Route a question to the right retrieval strategy and return grounded, enriched
 * occupations. This is the engine's single retrieval entry point (ADR-0008).
 *
 * - "Fit" questions ("careers for someone who likes X") map the stated interest
 *   to RIASEC type(s) (see ./interest) and rank occupations by their real O*NET
 *   interest scores (migration 0006).
 * - Everything else uses relevance-ranked full-text search (migrations 0002/0004).
 *
 * Both paths enrich each occupation with its tasks (0003) and top skills (0005).
 */
export async function retrieveForQuery(query: string, limit = 3): Promise<Occupation[]> {
  const q = query.trim();
  if (!q) return [];

  if (isFitQuery(q)) {
    const types = interestTypesFromQuery(q);
    if (types.length > 0) {
      try {
        const occupations = await searchByInterest(types, limit);
        if (occupations.length > 0) return occupations;
      } catch (err) {
        console.warn("[retrieve] interest match skipped:", (err as Error)?.message ?? err);
      }
    }
  }

  return searchOccupations(q, limit);
}

/**
 * Relevance-ranked full-text occupation search (ADR-0008), via the
 * `search_occupations` SQL function (migrations 0002 and 0004).
 */
export async function searchOccupations(query: string, limit = 3): Promise<Occupation[]> {
  const q = query.trim();
  if (!q) return [];

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("search_occupations", {
    query: q,
    max_results: limit,
  });
  if (error) throw new Error(`occupation search failed: ${error.message}`);

  const occupations = ((data as OccupationRow[]) ?? []).map(toOccupation);
  await enrich(supabase, occupations);
  return occupations;
}

/**
 * Rank occupations by alignment with the given RIASEC interest type(s), via the
 * `occupations_by_interest` SQL function (migration 0006).
 */
async function searchByInterest(types: string[], limit: number): Promise<Occupation[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("occupations_by_interest", {
    types,
    max_results: limit,
  });
  if (error) throw new Error(`interest search failed: ${error.message}`);

  const occupations = ((data as OccupationRow[]) ?? []).map(toOccupation);
  await enrich(supabase, occupations);
  return occupations;
}

/** Attach tasks (0003) and top skills (0005) to each occupation, best-effort. */
async function enrich(supabase: SupabaseClient, occupations: Occupation[]): Promise<void> {
  if (occupations.length === 0) return;
  await Promise.all([
    attachTasks(supabase, occupations),
    attachSkills(supabase, occupations),
    attachKnowledge(supabase, occupations),
    attachJobZone(supabase, occupations),
    attachWages(supabase, occupations),
  ]);
}

/**
 * Attach a sample of each occupation's tasks. Best-effort enrichment: if the
 * `task` table isn't loaded yet, we log and answer from occupation text alone
 * rather than failing the whole request.
 */
async function attachTasks(supabase: SupabaseClient, occupations: Occupation[]): Promise<void> {
  try {
    const codes = occupations.map((o) => o.onetSocCode);
    const { data, error } = await supabase
      .from("task")
      .select("onet_soc_code, task, task_type")
      .in("onet_soc_code", codes)
      .order("task_type", { ascending: true }); // "Core" sorts before "Supplemental"
    if (error) throw error;

    const byCode = new Map<string, string[]>();
    for (const row of (data ?? []) as { onet_soc_code: string; task: string }[]) {
      const list = byCode.get(row.onet_soc_code) ?? [];
      if (list.length < TASKS_PER_OCCUPATION) list.push(row.task);
      byCode.set(row.onet_soc_code, list);
    }
    for (const o of occupations) o.tasks = byCode.get(o.onetSocCode) ?? [];
  } catch (err) {
    console.warn("[retrieve] task enrichment skipped:", (err as Error)?.message ?? err);
  }
}

/**
 * Attach each occupation's top skills by importance. Best-effort: if the
 * `occupation_skill` table isn't loaded yet, we log and answer without skills
 * rather than failing the whole request.
 */
async function attachSkills(supabase: SupabaseClient, occupations: Occupation[]): Promise<void> {
  try {
    const codes = occupations.map((o) => o.onetSocCode);
    const { data, error } = await supabase
      .from("occupation_skill")
      .select("onet_soc_code, element_name, importance, level")
      .in("onet_soc_code", codes)
      .order("importance", { ascending: false });
    if (error) throw error;

    const byCode = new Map<string, OccupationSkill[]>();
    for (const row of (data ?? []) as {
      onet_soc_code: string;
      element_name: string;
      importance: number | null;
      level: number | null;
    }[]) {
      const list = byCode.get(row.onet_soc_code) ?? [];
      if (list.length < SKILLS_PER_OCCUPATION) {
        list.push({ name: row.element_name, importance: row.importance, level: row.level });
      }
      byCode.set(row.onet_soc_code, list);
    }
    for (const o of occupations) o.skills = byCode.get(o.onetSocCode) ?? [];
  } catch (err) {
    console.warn("[retrieve] skill enrichment skipped:", (err as Error)?.message ?? err);
  }
}

/** Attach each occupation's top knowledge areas by importance (migration 0007). */
async function attachKnowledge(supabase: SupabaseClient, occupations: Occupation[]): Promise<void> {
  try {
    const codes = occupations.map((o) => o.onetSocCode);
    const { data, error } = await supabase
      .from("occupation_knowledge")
      .select("onet_soc_code, element_name, importance, level")
      .in("onet_soc_code", codes)
      .order("importance", { ascending: false });
    if (error) throw error;

    const byCode = new Map<string, OccupationSkill[]>();
    for (const row of (data ?? []) as {
      onet_soc_code: string;
      element_name: string;
      importance: number | null;
      level: number | null;
    }[]) {
      const list = byCode.get(row.onet_soc_code) ?? [];
      if (list.length < KNOWLEDGE_PER_OCCUPATION) {
        list.push({ name: row.element_name, importance: row.importance, level: row.level });
      }
      byCode.set(row.onet_soc_code, list);
    }
    for (const o of occupations) o.knowledge = byCode.get(o.onetSocCode) ?? [];
  } catch (err) {
    console.warn("[retrieve] knowledge enrichment skipped:", (err as Error)?.message ?? err);
  }
}

/** Attach each occupation's typical preparation (Job Zone, migration 0008). */
async function attachJobZone(supabase: SupabaseClient, occupations: Occupation[]): Promise<void> {
  try {
    const codes = occupations.map((o) => o.onetSocCode);
    const [zones, refs] = await Promise.all([
      supabase.from("occupation_job_zone").select("onet_soc_code, job_zone").in("onet_soc_code", codes),
      supabase.from("job_zone_reference").select("job_zone, name, education, experience, job_training"),
    ]);
    if (zones.error) throw zones.error;
    if (refs.error) throw refs.error;

    const refByZone = new Map<number, JobZone>();
    for (const r of (refs.data ?? []) as {
      job_zone: number;
      name: string;
      education: string | null;
      experience: string | null;
      job_training: string | null;
    }[]) {
      refByZone.set(r.job_zone, {
        zone: r.job_zone,
        name: r.name,
        education: r.education,
        experience: r.experience,
        training: r.job_training,
      });
    }
    const zoneByCode = new Map<string, number>();
    for (const z of (zones.data ?? []) as { onet_soc_code: string; job_zone: number }[]) {
      zoneByCode.set(z.onet_soc_code, z.job_zone);
    }
    for (const o of occupations) {
      const zone = zoneByCode.get(o.onetSocCode);
      if (zone !== undefined) o.jobZone = refByZone.get(zone);
    }
  } catch (err) {
    console.warn("[retrieve] job-zone enrichment skipped:", (err as Error)?.message ?? err);
  }
}

/** Attach each occupation's BLS wage figures (migration 0009). */
async function attachWages(supabase: SupabaseClient, occupations: Occupation[]): Promise<void> {
  try {
    const codes = occupations.map((o) => o.onetSocCode);
    const { data, error } = await supabase
      .from("occupation_wage")
      .select("onet_soc_code, annual_median, annual_mean, hourly_median, hourly_mean")
      .in("onet_soc_code", codes);
    if (error) throw error;

    const byCode = new Map<string, Wage>();
    for (const row of (data ?? []) as {
      onet_soc_code: string;
      annual_median: number | null;
      annual_mean: number | null;
      hourly_median: number | null;
      hourly_mean: number | null;
    }[]) {
      byCode.set(row.onet_soc_code, {
        annualMedian: row.annual_median,
        annualMean: row.annual_mean,
        hourlyMedian: row.hourly_median,
        hourlyMean: row.hourly_mean,
      });
    }
    for (const o of occupations) {
      const w = byCode.get(o.onetSocCode);
      if (w) o.wage = w;
    }
  } catch (err) {
    console.warn("[retrieve] wage enrichment skipped:", (err as Error)?.message ?? err);
  }
}
