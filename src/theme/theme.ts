import { createTheme } from "@mui/material/styles";
import { light, dark, radii } from "./palette";

/**
 * Compass design system (owner-defined; see ADR-0007).
 *
 * - Light + dark colour schemes via MUI CSS variables. The colour-scheme
 *   selector is "media", so dark mode follows the OS automatically with no
 *   hydration flash and no toggle (a user-facing toggle is a later addition —
 *   it would switch the selector to "class"/"data" + InitColorSchemeScript).
 * - Fonts are loaded in the root layout and exposed as CSS variables
 *   (--font-heading = Plus Jakarta Sans, --font-body = Lexend).
 * - `palette.chat.*` carries the chat-surface colours that don't map to a
 *   standard MUI slot (user/bot bubbles and their borders).
 *
 * Accessibility: light-mode terracotta is #B35437 so white text reaches 4.95:1
 * (WCAG AA for normal text). Ochre uses dark text (white on ochre fails); in
 * dark mode terracotta/gold use dark text (AAA). See ADR-0007.
 */

interface ChatPalette {
  userBubble: string;
  userBubbleText: string;
  botBubble: string;
  botBubbleBorder: string;
}

declare module "@mui/material/styles" {
  interface Palette {
    chat: ChatPalette;
  }
  interface PaletteOptions {
    chat?: ChatPalette;
  }
}

const headingFamily = "var(--font-heading)";
const bodyFamily = "var(--font-body)";
const headingVariant = { fontFamily: headingFamily, fontWeight: 600 } as const;

const theme = createTheme({
  cssVariables: { colorSchemeSelector: "media" },
  colorSchemes: {
    light: {
      palette: {
        mode: "light",
        primary: { main: light.accent, contrastText: "#FFFFFF" }, // terracotta
        secondary: { main: light.accentSecondary, contrastText: light.ink }, // ochre — dark text
        background: { default: light.canvas, paper: light.botBubble },
        text: { primary: light.ink, secondary: light.muted },
        divider: light.botBubbleBorder,
        chat: {
          userBubble: light.userBubble,
          userBubbleText: light.userBubbleText,
          botBubble: light.botBubble,
          botBubbleBorder: light.botBubbleBorder,
        },
      },
    },
    dark: {
      palette: {
        mode: "dark",
        primary: { main: dark.accent, contrastText: dark.canvas }, // soft terracotta — dark text (AAA)
        secondary: { main: dark.accentSecondary, contrastText: dark.canvas }, // soft gold — dark text (AAA)
        background: { default: dark.canvas, paper: dark.botBubble },
        text: { primary: dark.ink, secondary: dark.muted },
        divider: dark.botBubbleBorder,
        chat: {
          userBubble: dark.userBubble,
          userBubbleText: dark.userBubbleText,
          botBubble: dark.botBubble,
          botBubbleBorder: dark.botBubbleBorder,
        },
      },
    },
  },
  shape: { borderRadius: radii.card }, // 12px default for cards/surfaces
  typography: {
    fontFamily: bodyFamily, // Lexend
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    h1: { ...headingVariant },
    h2: { ...headingVariant },
    h3: { ...headingVariant },
    h4: { ...headingVariant },
    h5: { ...headingVariant },
    h6: { ...headingVariant },
    subtitle1: { fontFamily: headingFamily, fontWeight: 500 },
    subtitle2: { fontFamily: headingFamily, fontWeight: 500 },
    button: { fontFamily: headingFamily, fontWeight: 600, textTransform: "none" },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
  },
});

export default theme;
