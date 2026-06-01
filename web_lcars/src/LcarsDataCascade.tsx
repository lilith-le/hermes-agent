/**
 * LcarsDataCascade — Multi-column numeric readout.
 *
 * Faithfully mirrors the top-right data cascade from
 * https://www.thelcars.com/menu/ (.data-cascade-wrapper / .data-column / .dc-row-*).
 *
 * Structure: flex-wrap container with N columns of 9 rows each.
 * Columns pack right-to-left via justify-content: flex-end.
 * Rows use dc-row-1 through dc-row-7 classes for staggered
 * color-cycling animations that sweep left-to-right in waves.
 *
 * Animation: IMPLEMENTED — the staggered data-group-N keyframes are the
 * defining visual identity of a data cascade.  Each dc-row-* class maps
 * to a specific animation group with progressive delay offsets, creating
 * the wave effect where numbers appear in cascading sweeps.
 *
 * Font: Antonio display font (not monospace), matching the reference
 * `.data-column` font-family exactly.
 *
 * @see lcars-metrics.ts — CASCADE_FONT_SIZE, CASCADE_ROW_HEIGHT
 * @see lcars-tokens.ts  — PALETTE.orange
 */

import { CASCADE_FONT_SIZE, CASCADE_ROW_HEIGHT } from "./lcars-metrics";
import "./LcarsDataCascade.css";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LcarsDataCascadeProps {
  /**
   * Column data.  Each column is an array of row values (strings or numbers).
   * Defaults to a built-in placeholder set matching the reference density.
   */
  columns?: (string | number)[][];

  /** Color for the numeric readouts. Default: #f80 (reference orange). */
  color?: string;

  /** Font size override in px. Default: CASCADE_FONT_SIZE (14). */
  fontSize?: number;

  /** Row height override in px. Default: CASCADE_ROW_HEIGHT (17). */
  rowHeight?: number;

  /**
   * Enable staggered cascade animation.  Default: true.
   * The animation is the defining identity of a data cascade — it creates
   * the wave effect where numbers sweep into view from left to right.
   * Set to false for a static readout (useful for performance or testing).
   */
  animated?: boolean;
}

// ---------------------------------------------------------------------------
// Row class mapping — dc-row-1 through dc-row-7 cycle across the 9 rows.
// Pattern from the reference site:
//   row 0 → dc-row-1,  row 1 → dc-row-1,  row 2 → dc-row-2,
//   row 3 → dc-row-3,  row 4 → dc-row-3,  row 5 → dc-row-4,
//   row 6 → dc-row-5,  row 7 → dc-row-6,  row 8 → dc-row-7
// ---------------------------------------------------------------------------

const DC_ROW_CLASSES = [
  "dc-row-1", "dc-row-1", "dc-row-2",
  "dc-row-3", "dc-row-3", "dc-row-4",
  "dc-row-5", "dc-row-6", "dc-row-7",
] as const;

// ---------------------------------------------------------------------------
// Placeholder data — mirrors the reference density (24 columns × 9 rows)
// ---------------------------------------------------------------------------

const PLACEHOLDER_COLUMNS: (string | number)[][] = [
  [93, 1853, 24109, 7, 7024, 322, 4149, 86, "05"],
  [21509, 68417, 80, 2048, 319825, 46233, "05", 2014, 30986],
  [585101, 25403, 31219, 752, "0604", 21048, 293612, 534082, 206],
  [2107853, 12201972, 24487255, 30412, 98, 4024161, 888, 35045462, 41520257],
  [33, 56, "04", 69, 41, 15, 25, 65, 21],
  ["0223", 688, 28471, 21366, 8654, 31, 1984, 272, 21854],
  [633, 51166, 41699, 6188, 15033, 21094, 32881, 26083, 2143],
  [406822, 81205, 91007, 38357, 110, 2041, 312, 57104, "00708"],
  [12073, 688, 21982, 20254, 55, 38447, 26921, 285, 30102],
  [21604, 15421, 25, 3808, 582031, 62311, 85799, 87, 6895],
  [72112, 101088, 604122, 126523, 86801, 8447, 210486, "LV426", 220655],
  [272448, 29620, 339048, 31802, 9859, 672304, 581131, 338, 70104],
  [16182, 711632, 102955, 2061, 5804, 850233, 833441, 465, 210047],
  [75222, 98824, 63, 858552, 696730, 307124, 58414, 209, 808044],
  [331025, 62118, 2700, 395852, 604206, 26, 309150, 885, 210411],
  [817660, 121979, 20019, 462869, 25002, 308, 52074, 33, 80544],
  [1070, "020478", 26419, 372122, 2623, 79, 90008, 8049, 251664],
  [900007, 704044, 982365, 25819, 385, 656214, 409, 218563, 527222],
  [80106, 1314577, 39001, 7162893, 12855, 57, 23966, 4, 6244009],
  [2352, 308, 928, 2721, 8890, 402, 540, 795, 23],
  [66880, 8675309, 821533, 249009, 51922, 600454, 9035768, 453571, 825064],
  [131488, 641212, 218035, 37, 6022, 82, 572104, 799324, 4404],
  [8807, 4481, 8915, 2104, 1681, 326, 446, 8337, 526],
  [593, 8057, 22, 23, 6722, 890, 2608, 7274, 2103],
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function LcarsDataCascade({
  columns = PLACEHOLDER_COLUMNS,
  color = "#f80",
  fontSize = CASCADE_FONT_SIZE,
  rowHeight = CASCADE_ROW_HEIGHT,
  animated = true,
}: LcarsDataCascadeProps) {
  const cascadeStyle = {
    "--_dc-font-size": `${fontSize}px`,
    "--_dc-row-h": `${rowHeight}px`,
    "--_dc-color": color,
  } as React.CSSProperties;

  const className = [
    "lcars-data-cascade",
    animated ? "lcars-data-cascade--animated" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} style={cascadeStyle} aria-hidden="true">
      {columns.map((col, ci) => (
        <div key={ci} className="data-column">
          {col.map((val, ri) => (
            <span key={ri} className={DC_ROW_CLASSES[ri % DC_ROW_CLASSES.length]}>
              {val}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

LcarsDataCascade.displayName = "LcarsDataCascade";
(LcarsDataCascade as typeof LcarsDataCascade & { lcarsSlot?: string }).lcarsSlot = "cascade";
