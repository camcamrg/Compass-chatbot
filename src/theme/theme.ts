import { createTheme } from "@mui/material/styles";

/**
 * ─────────────────────────────────────────────────────────────────────────
 *  PLACEHOLDER THEME — design system not yet defined.
 *
 *  Typography and palette are intentionally left at MUI defaults until the
 *  owner specifies them. Do NOT treat these values as the product's visual
 *  identity. Replace `palette` and `typography` below when the design system
 *  is decided (tracked as the design-system task; see docs/backlog).
 *
 *  Keep this file as the single source of truth for theme tokens so the rest
 *  of the app reads design decisions from one place (see ADR-0005).
 * ─────────────────────────────────────────────────────────────────────────
 */
const theme = createTheme({
  // palette: {},      // TODO(design-system): owner-defined colour palette
  // typography: {},   // TODO(design-system): owner-defined type scale + fonts
  cssVariables: true,
});

export default theme;
