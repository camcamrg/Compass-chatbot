-- Compass — ranked occupation search (ADR-0008)
--
-- Returns best matches FIRST, ordered by full-text relevance (title is weighted
-- higher via the stored search_tsv), with a fuzzy-title fallback for typos and
-- partial titles. This fixes the earlier unranked search, which returned
-- arbitrary matching rows and could crowd the best match out of the top N
-- (e.g. "software developer" missing "Software Developers").
--
-- The query text is passed as a parameter (never string-concatenated into SQL),
-- so it is not an injection vector. Run this in the Supabase SQL editor once.

create or replace function search_occupations(query text, max_results int default 3)
returns table (onet_soc_code text, title text, description text)
language plpgsql
stable
as $$
declare
  tsq tsquery := websearch_to_tsquery('english', query);
  hits int;
begin
  -- Primary: full-text, ranked by relevance.
  return query
    select o.onet_soc_code, o.title, o.description
    from occupation o
    where o.search_tsv @@ tsq
    order by ts_rank(o.search_tsv, tsq) desc, o.onet_soc_code
    limit max_results;

  get diagnostics hits = row_count;
  if hits > 0 then
    return;
  end if;

  -- Fallback: fuzzy title match when full-text finds nothing.
  return query
    select o.onet_soc_code, o.title, o.description
    from occupation o
    where o.title % query
    order by similarity(o.title, query) desc, o.onet_soc_code
    limit max_results;
end;
$$;

grant execute on function search_occupations(text, int) to anon, authenticated, service_role;
