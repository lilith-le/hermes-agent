/**
 * LCARS design tokens.
 *
 * Phase 2a scope: palette families, semantic shell colors, and condensed
 * typography fallbacks only. Structural geometry lives in lcars-metrics.ts.
 */

// ---------------------------------------------------------------------------
// Reference palette families
// ---------------------------------------------------------------------------

export const PALETTE = {
  bluey: "#8899ff",
  orange: "#ff8800",
  butterscotch: "#ff9966",
  peach: "#ff8866",
  africanViolet: "#cc99ff",
  lilac: "#cc55ff",
  moonlitViolet: "#9966ff",
  tomato: "#ff5555",
  red: "#cf4f4f",

  gold: "#ffaa00",
  sunflower: "#ffcc99",
  sky: "#aaaaff",
  spaceWhite: "#f5f6fa",
  black: "#000000",
} as const;

// ---------------------------------------------------------------------------
// Semantic shell surfaces
// ---------------------------------------------------------------------------

export const SURFACE = {
  page: PALETTE.black,
  contentWell: PALETTE.black,
  panel: "#050505",
  panelRaised: "#0d0d0d",
  panelInset: "#020202",
} as const;

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

export const FONT_FAMILY = {
  display: "'Antonio', 'Arial Narrow', 'Avenir Next Condensed', sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', 'SF Mono', Menlo, monospace",
} as const;

export const FONT_SIZE = {
  xs: 11,
  sm: 13,
  base: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  hero: 36,
  banner: 64,
} as const;

export const FONT_WEIGHT = {
  regular: 400,
  medium: 500,
  bold: 700,
} as const;

export const LETTER_SPACING = {
  tight: 0,
  normal: 0.5,
  wide: 1,
  wider: 2,
  widest: 4,
} as const;

// ---------------------------------------------------------------------------
// Spacing + radii helpers
// ---------------------------------------------------------------------------

export const SPACE = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const RADIUS = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 16,
  ear: 32,
  giantEar: 100,
  pill: 9999,
} as const;

// ---------------------------------------------------------------------------
// Semantic tokens used by shell components
// ---------------------------------------------------------------------------

export const SEMANTIC = {
  pageText: PALETTE.africanViolet,
  controlSurfaceText: PALETTE.black,
  textPrimary: PALETTE.orange,
  textSecondary: PALETTE.bluey,
  textMuted: PALETTE.africanViolet,
  textInverse: PALETTE.black,

  statusOk: "#55ff55",
  statusError: PALETTE.tomato,
  statusWarning: PALETTE.peach,

  borderPrimary: PALETTE.orange,
  borderSecondary: PALETTE.bluey,
  borderMuted: PALETTE.africanViolet,

  accent: PALETTE.orange,
  accentHover: PALETTE.sunflower,
} as const;

export const LcarsTokens = {
  palette: PALETTE,
  surface: SURFACE,
  font: FONT_FAMILY,
  fontSize: FONT_SIZE,
  fontWeight: FONT_WEIGHT,
  letterSpacing: LETTER_SPACING,
  space: SPACE,
  radius: RADIUS,
  semantic: SEMANTIC,
} as const;
