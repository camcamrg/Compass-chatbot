-- Compass — relevance-ranked, natural-language occupation search (ADR-0008)
--
-- Supersedes the function body from migration 0002. The old version used
-- websearch_to_tsquery, which ANDs every term, so a natural question like
-- "what are the typical day-to-day tasks of a registered nurse" failed unless
-- EVERY word appeared in one occupation. This version builds an OR query from
-- the question's content words (stemmed, stopwords dropped by the english
-- config) and orders by ts_rank, so matching the important terms is enough and
-- the best match comes first. Fuzzy title fallback is unchanged.
--
-- Run this in the Supabase SQL editor once (create-or-replace; safe to re-run).

create or replace function search_occupations(query text, max_results int default 3)
returns table (onet_soc_code text, title text, description text)
language plpgsql
stable
as $$
declare
  tsq tsquery;
  hits int;
begin
  -- OR together the query's content lexemes (already stemmed + stopword-filtered
  -- by to_tsvector). nullif handles stopword-only input.
  select nullif(string_agg(lexeme, ' | '), '')::tsquery
  into tsq
  from unnest(to_tsvector('english', query));

  if tsq is not null then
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
  end if;

  -- Fallback: fuzzy title match (typos, partial titles).
  return query
    select o.onet_soc_code, o.title, o.description
    from occupation o
    where o.title % query
    order by similarity(o.title, query) desc, o.onet_soc_code
    limit max_results;
end;
$$;

grant execute on function search_occupations(text, int) to anon, authenticated, service_role;
