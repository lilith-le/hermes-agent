/**
 * LCARS shell geometry and breakpoint tokens.
 *
 * Phase 2b scope: reusable structural constants only. No component or CSS
 * implementation belongs here.
 */

// ---------------------------------------------------------------------------
// Reference breakpoints
// ---------------------------------------------------------------------------

export const BREAKPOINTS = {
  ultraWide: 1500,
  wide: 1300,
  standard: 950,
  narrow: 750,
  compact: 540,
} as const;

export type BreakpointKey = keyof typeof BREAKPOINTS;

export const MEDIA_QUERIES = {
  ultraWideDown: `(max-width: ${BREAKPOINTS.ultraWide}px)`,
  wideDown: `(max-width: ${BREAKPOINTS.wide}px)`,
  standardDown: `(max-width: ${BREAKPOINTS.standard}px)`,
  narrowDown: `(max-width: ${BREAKPOINTS.narrow}px)`,
  compactDown: `(max-width: ${BREAKPOINTS.compact}px)`,
} as const;

// ---------------------------------------------------------------------------
// Left stack + nav widths
// ---------------------------------------------------------------------------

export const LEFT_STACK_WIDTH = {
  base: 240,
  ultraWide: 200,
  wide: 180,
  standard: 150,
  narrow: 120,
  compact: 62,
} as const;

export const NAV_WIDTH = {
  base: 240,
  ultraWide: 210,
  wide: 180,
  narrow: 174,
  compact: 48, // percentage fallback handled by layout on very narrow screens
} as const;

// ---------------------------------------------------------------------------
// Radius families
// ---------------------------------------------------------------------------

export const STACK_RADIUS = {
  base: 160,
  ultraWide: 130,
  wide: 100,
  narrow: 80,
  compact: 40,
} as const;

export const CONTENT_RADIUS = {
  base: 60,
  wide: 40,
  narrow: 34,
} as const;

// ---------------------------------------------------------------------------
// Bars, cuts, and borders
// ---------------------------------------------------------------------------

export const BAR_HEIGHT = {
  base: 28,
  ultraWide: 24,
  wide: 20,
  narrow: 16,
  compact: 10,
} as const;

export const PANEL_BORDER_WIDTH = {
  base: 4,
  compact: 3,
} as const;

export const BAR_BORDER_WIDTH = {
  base: 6,
  standard: 4,
  compact: 3,
} as const;

export const DIVIDER_HEIGHT = {
  base: 8,
  ultraWide: 6,
  compact: 5,
} as const;

export const BAR_CUT_WIDTH = 34; // percent
export const BAR_CUT_OUT_WIDTH = 34; // percent

export const BAR_SEGMENTS = {
  leading: 40,
  notch: 4,
  bridge: 17,
  tail: 4,
} as const;

// ---------------------------------------------------------------------------
// Banner and route framing
// ---------------------------------------------------------------------------

export const BANNER_TITLE_CLAMP = "clamp(1.25rem, 0.75rem + 4vw, 4rem)";
export const BANNER_TITLE_MAX = 64;
export const BANNER_ROUTE_SCALE = 1;
export const ROUTE_BAND_MIN_HEIGHT = 28;

// ---------------------------------------------------------------------------
// Data cascade sizing
// ---------------------------------------------------------------------------

export const CASCADE_FONT_SIZE = 14;
export const CASCADE_ROW_HEIGHT = 16;
export const CASCADE_COLUMNS = 24;
export const CASCADE_ROWS = 9;

// ---------------------------------------------------------------------------
// Layout spacing helpers
// ---------------------------------------------------------------------------

export const SHELL_GAP = 10;
export const LEFT_FRAME_PADDING = {
  base: 12,
  compact: 8,
} as const;

export const TOP_SECTION_MIN_HEIGHT = 288;

// ---------------------------------------------------------------------------
// Compatibility aliases for early Phase 2 scaffolding
// ---------------------------------------------------------------------------

export const LEFT_RAIL_WIDTH = LEFT_STACK_WIDTH.wide;
export const TOP_BAR_HEIGHT = 72;
export const TOP_BAR_BORDER = BAR_BORDER_WIDTH.base;
export const BOTTOM_BAR_HEIGHT = BAR_HEIGHT.base;
export const BOTTOM_BAR_BORDER = PANEL_BORDER_WIDTH.base;
export const TOP_CORNER_RADIUS = STACK_RADIUS.wide;
export const BOTTOM_CORNER_RADIUS = STACK_RADIUS.wide;
export const TOP_RIGHT_RADIUS = 0;
export const BOTTOM_RIGHT_RADIUS = CONTENT_RADIUS.wide;

export const LcarsMetrics = {
  breakpoints: BREAKPOINTS,
  mediaQueries: MEDIA_QUERIES,
  leftStackWidth: LEFT_STACK_WIDTH,
  navWidth: NAV_WIDTH,
  stackRadius: STACK_RADIUS,
  contentRadius: CONTENT_RADIUS,
  barHeight: BAR_HEIGHT,
  panelBorderWidth: PANEL_BORDER_WIDTH,
  barBorderWidth: BAR_BORDER_WIDTH,
  dividerHeight: DIVIDER_HEIGHT,
  barCutWidth: BAR_CUT_WIDTH,
  barCutOutWidth: BAR_CUT_OUT_WIDTH,
  barSegments: BAR_SEGMENTS,
  bannerTitleClamp: BANNER_TITLE_CLAMP,
  bannerTitleMax: BANNER_TITLE_MAX,
  bannerRouteScale: BANNER_ROUTE_SCALE,
  routeBandMinHeight: ROUTE_BAND_MIN_HEIGHT,
  cascadeFontSize: CASCADE_FONT_SIZE,
  cascadeRowHeight: CASCADE_ROW_HEIGHT,
  cascadeColumns: CASCADE_COLUMNS,
  cascadeRows: CASCADE_ROWS,
  shellGap: SHELL_GAP,
  leftFramePadding: LEFT_FRAME_PADDING,
  topSectionMinHeight: TOP_SECTION_MIN_HEIGHT,
} as const;
