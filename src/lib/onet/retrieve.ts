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

function toOccupation(r: OccupationRow): Occupation {
  return { onetSocCode: r.onet_soc_code, title: r.title, description: r.description };
}

/**
 * Find occupations relevant to a free-text query (ADR-0008).
 *
 * Delegates to the `search_occupations` SQL function (db/migrations/0002), which
 * ranks full-text matches by relevance (ts_rank, title weighted higher) and
 * falls back to fuzzy title matching — so the best match comes first instead of
 * an arbitrary row. Semantic/embeddings retrieval is a later improvement; the
 * engine only depends on this function's shape, so that swap won't touch the
 * engine or UI.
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
  return ((data as OccupationRow[]) ?? []).map(toOccupation);
}
