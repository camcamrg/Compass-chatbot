# Submission note: how Compass sources wage data

## The gap

Compass answers career questions only from retrieved records — it never lets the
language model invent facts. One thing job seekers ask most is *"what does this
pay?"*, but the O\*NET database (my main data source) **contains no wage data at
all**. So to answer pay questions honestly, I needed a second, trustworthy source.

## The source: BLS OEWS

Wages come from the U.S. Bureau of Labor Statistics **Occupational Employment and
Wage Statistics (OEWS)** program — the official U.S. government survey of what
occupations earn. I used the **May 2025 national file**. It's public-domain
government data, so it's free to use with attribution, and it's authoritative.

## How O\*NET and BLS are joined

Both datasets identify occupations with the federal **SOC (Standard Occupational
Classification)** code, so they line up cleanly:

- O\*NET uses an extended code like `29-1141.00` (Registered Nurses).
- BLS uses the 7-character SOC code `29-1141`.

I join them by taking the first 7 characters of the O\*NET code and matching it to
the BLS SOC code. I load **only** BLS's "detailed" occupation rows (not the rolled-up
summary rows), so each occupation maps to the right figures.

## Keeping it honest

- Where BLS **suppresses** a value (confidential) or marks a wage as
  **top-coded** (above its reporting ceiling), I store it as empty rather than
  guessing a number. For example, salaried roles like teachers have no hourly wage,
  so Compass simply doesn't show one.
- The wage figures are handed to the language model as part of the grounded record,
  the same as every other fact. The model phrases the answer; it is never the source
  of the number. If an occupation has no wage on file, Compass still answers from the
  O\*NET facts it does have and invents no salary.

## Result

The deployed app now answers pay questions with real, cited figures. Asking *"What
does a registered nurse earn?"* returns a median annual salary of **$97,550** and a
median hourly wage of **$46.90**, with the occupation cited — straight from BLS.

961 occupations now carry wage data.

## Attribution

Wage and employment figures are from the U.S. Bureau of Labor Statistics,
Occupational Employment and Wage Statistics (OEWS). O\*NET career data is by the U.S.
Department of Labor (USDOL/ETA), used under CC BY 4.0; O\*NET® is a trademark of
USDOL/ETA. Both credits appear in the product footer.

The full reasoning and alternatives I considered are recorded in
[ADR-0009](adr/0009-wages-from-bls-oews.md).
