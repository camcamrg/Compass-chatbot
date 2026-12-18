/**
 * Design tokens — Compass "warm, approachable coach" palette.
 *
 * Owner-defined (see ADR-0007). This file is the single, human-readable source
 * of the colour values; `theme.ts` maps them onto the MUI theme. Change colours
 * here, not scattered through components.
 *
 * Usage intent:
 *  - Terracotta (primary accent) is used SPARINGLY: send button, active
 *    quick-reply pills, and key CTA buttons only — so the screen stays calm.
 *  - Teal is the user's own chat bubble.
 *  - Ochre/gold is the secondary accent.
 */

export const light = {
  canvas: "#FAF8F5", // App canvas — warm alabaster
  botBubble: "#FFFFFF", // Bot bubble / card surface
  botBubbleBorder: "#EAE5DC", // Card / bot-bubble border
  userBubble: "#1F5E5B", // User bubble — deep warm teal
  userBubbleText: "#FFFFFF",
  ink: "#26231F", // Primary ink — warm charcoal
  muted: "#6E685F", // Muted / meta text — warm taupe
  accent: "#B35437", // Primary accent — warm terracotta (deepened for AA: white text 4.95:1)
  accentSecondary: "#D99B26", // Secondary accent — warm ochre
} as const;

export const dark = {
  canvas: "#181715", // Warm espresso charcoal
  botBubble: "#24221F",
  botBubbleBorder: "#36332E",
  userBubble: "#2A726E", // Muted forest teal
  userBubbleText: "#F4F1EA",
  ink: "#F3F1E9", // Soft cream (owner-chosen font color)
  muted: "#A39D93", // Warm stone
  accent: "#E08568", // Soft terracotta
  accentSecondary: "#E8B044", // Soft gold
} as const;

/** Corner radii — soften corners to reinforce the approachable tone. */
export const radii = {
  bubble: 18, // chat bubbles (16–20px)
  card: 12, // structured job / resume cards
} as const;
