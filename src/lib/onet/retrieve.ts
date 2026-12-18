import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { isFitQuery, interestTypesFromQuery } from "./interest";

/** A skill an occupation requires, with its O*NET ratings. */
export interface OccupationSkill {
  name: string;
  importance: number | null; // IM scale, 1-5
  level: number | null; // LV scale, 0-7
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
}

interface OccupationRow {
  onet_soc_code: string;
  title: string;
  description: string;
}

const TASKS_PER_OCCUPATION = 8;
const SKILLS_PER_OCCUPATION = 8;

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
  await Promise.all([attachTasks(supabase, occupations), attachSkills(supabase, occupations)]);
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
