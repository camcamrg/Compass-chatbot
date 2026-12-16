import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/server";

/** A grounded O*NET occupation record (slice: title + description). */
export interface Occupation {
  onetSocCode: string;
  title: string;
  description: string;
}

interface OccupationRow {
  onet_soc_code: string;
  title: string;
  description: string;
}

const SELECT = "onet_soc_code, title, description";

function toOccupation(r: OccupationRow): Occupation {
  return { onetSocCode: r.onet_soc_code, title: r.title, description: r.description };
}

/**
 * Find occupations relevant to a free-text query (ADR-0008).
 *
 * Strategy for the slice: Postgres full-text search over the weighted
 * title+description tsvector; if that finds nothing, fall back to a fuzzy title
 * match. Semantic/embeddings retrieval is a later improvement — the engine only
 * depends on this function's shape, so that swap won't touch the engine or UI.
 */
export async function searchOccupations(query: string, limit = 3): Promise<Occupation[]> {
  const q = query.trim();
  if (!q) return [];

  const supabase = getSupabaseAdmin();

  const fts = await supabase
    .from("occupation")
    .select(SELECT)
    .textSearch("search_tsv", q, { type: "websearch" })
    .limit(limit);
  if (fts.error) throw new Error(`occupation search failed: ${fts.error.message}`);
  if (fts.data && fts.data.length > 0) {
    return (fts.data as OccupationRow[]).map(toOccupation);
  }

  const byTitle = await supabase
    .from("occupation")
    .select(SELECT)
    .ilike("title", `%${q}%`)
    .limit(limit);
  if (byTitle.error) throw new Error(`occupation title search failed: ${byTitle.error.message}`);
  return ((byTitle.data as OccupationRow[]) ?? []).map(toOccupation);
}
