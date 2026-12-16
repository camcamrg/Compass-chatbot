# ADR-0007: Design system in the MUI theme (light + dark via CSS variables)

- Status: accepted
- Date: 2026-12-16

## Context and problem statement

CLAUDE.md and ADR-0005 left the visual design owner-defined and deferred. The
owner has now specified the "warm, approachable coach" design system: a full
light and dark palette (warm neutrals, teal chat, terracotta/ochre accents), two
typefaces (Plus Jakarta Sans for headings/actions, Lexend for body/chat), soft
corner radii, and a rule to use terracotta sparingly. We need to decide **how**
this lives in the codebase so it is consistent, themeable, and dark-mode capable.

## Decision drivers

- One source of truth for design tokens (no colours/fonts scattered in components).
- Light and dark schemes, following the OS, with no hydration flash.
- Chat-surface colours (user/bot bubbles) that don't map to standard MUI slots.
- Accessibility (WCAG 2.2 AA) considered up front.
- Keep page components as Server Components where possible.

## Considered options

1. **Encode the system in the MUI theme** using `createTheme` with `colorSchemes`
   (light/dark) + CSS variables; custom `palette.chat.*` tokens for bubbles;
   fonts via `next/font` exposed as CSS variables.
2. **Hardcode colours/fonts in components** (or per-component CSS modules).
3. **Swap in a utility-CSS system** (e.g. Tailwind) for styling.

## Decision outcome

Chosen: **Option 1 — the MUI theme is the design system.**

- Tokens live in `src/theme/palette.ts`; `src/theme/theme.ts` maps them to the
  theme. Terracotta → `primary`, ochre → `secondary`, warm neutrals → background/
  text/divider, teal and bubble surfaces → custom `palette.chat.*`.
- `cssVariables: { colorSchemeSelector: "media" }` makes dark mode follow the OS
  purely via CSS (no JS, no flash). A user-facing toggle later means switching the
  selector to `class`/`data` + `InitColorSchemeScript` + `useColorScheme`.
- Fonts load in the root layout via `next/font` and are referenced as
  `var(--font-heading)` / `var(--font-body)` in the theme.
- Components read custom tokens as CSS-variable strings (`theme.vars.palette.…`),
  so pages that use them stay Server Components (function-form `sx` cannot cross
  the server/client boundary).

Option 2 guarantees drift and makes dark mode and re-theming painful. Option 3
would replace the component library we already chose (ADR-0005) for no gain here.

### Consequences

- Good: one place to change the look; dark mode is automatic; re-theming is a
  token edit; bubble colours are first-class tokens that switch per scheme.
- Good: verified rendering in both schemes (screenshots) and in the built CSS
  (both light and dark `--mui-palette-chat-*` variables emitted).
- Bad / cost: the owner's original light terracotta (`#C86D51`) gave white text
  only ~3.64:1 (AA for large/bold text only). **Resolved 2026-12-16:** the owner
  deepened light-mode terracotta to **`#B35437`**, where white text is 4.95:1 —
  WCAG AA for normal text. (Dark-mode terracotta uses dark text at 6.59:1 — AAA.
  Ochre always uses dark text; white on ochre fails at 2.42:1.)
- Bad / cost: custom palette tokens require TypeScript module augmentation and the
  `theme.vars` indirection in Server Components — a small amount of ceremony.
- Bad / cost: `media` selector means no manual light/dark toggle yet (accepted
  for v1).

## Confirmation

- `npm run build` + `npm run lint` green; the landing page renders the tokens in
  both schemes (verified via browser screenshots, light and dark).
- Design tokens exist only in `src/theme/*`; components reference theme tokens,
  not raw hex. Verified by review.
- A contrast check (manual, recorded here) covers the key foreground/background
  pairs; after deepening light terracotta to `#B35437`, all text pairs meet WCAG
  AA for normal text.
```
