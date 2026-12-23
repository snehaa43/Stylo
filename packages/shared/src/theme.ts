/**
 * Stylo Editorial Design Tokens shared across platforms.
 * Matches the sharp-edged, crisp-white and warm-espresso palette of Stylo Web.
 */
export const STYLO_COLORS = {
  background: "#ffffff",
  surface: "#ffffff",
  surfaceSubtle: "#faf7f2",
  sidebarWarm: "#f6ecd4",
  primary: "#3b2112",
  primaryHover: "#56331c",
  accent: "#ff5a00",
  mutedBrown: "#7a5b47",
  text: "#1a1410",
  textMuted: "#6c6158",
  border: "#e5dfd7",
  borderStrong: "#d6c9bc",
  sageBg: "#eef3ec",
  sageText: "#2f4b32",
  blushBg: "#f8ede8",
  blushText: "#6f3722",
  dangerBg: "#fdf2f2",
  dangerBorder: "#f1c4c4",
  dangerText: "#9f2b2b",
  white: "#ffffff",
} as const;

export const STYLO_SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
} as const;

export const STYLO_RADIUS = {
  sharp: 0,
  subtle: 2,
} as const;
