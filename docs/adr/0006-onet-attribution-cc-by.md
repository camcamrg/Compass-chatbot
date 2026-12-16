# ADR-0006: Ship O\*NET CC BY 4.0 attribution in-product

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

O\*NET data is licensed CC BY 4.0, which permits commercial use **only with
attribution**, and USDOL/ETA's terms require `O*NET®` to be used as an adjective
and the trademark acknowledged. The product is built entirely on this data, so we
must decide how and where attribution appears.

## Decision drivers

- Legal compliance with CC BY 4.0 and O\*NET trademark terms.
- Attribution must be visible to users, not buried.
- The wording must be stable and reused verbatim wherever it appears.

## Considered options

1. **Display the full attribution string in the product UI** (persistent footer)
   and repeat it in the README and architecture docs.
2. Put attribution only in the repo/docs, not in the running product.
3. A short "powered by O\*NET" line without the full required notice.

## Decision outcome

Chosen: **Option 1.**

The exact notice: _"This application incorporates information from O\*NET 31.1
Database by the U.S. Department of Labor, Employment and Training Administration
(USDOL/ETA), used under the CC BY 4.0 license. O\*NET® is a trademark of
USDOL/ETA."_ It renders in the app (footer) and is repeated in the README and
architecture doc §8.

### Consequences

- Good: compliant with the license and trademark terms; users can see the source
  of the data, which also supports the trust/grounding story.
- Bad / cost: the notice occupies UI space and must be preserved in every layout
  the design system later introduces — a standing constraint on design.
- Bad / cost: the release string (`31.1`) must be updated whenever the loaded
  O\*NET release changes (ties to ADR-0001's reload process).

## Confirmation

- The attribution string is present in the rendered app (`src/app/page.tsx`
  today) and in `README.md`.
- When the design system lands, a check (review or test) confirms the notice
  remains visible and `O*NET®` is used as an adjective.
