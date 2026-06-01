/**
 * LcarsDataCascade — multi-column numeric readout for the LCARS shell.
 *
 * Faithfully mirrors the top-right data cascade from
 * https://www.thelcars.com/menu/ (.data-cascade-wrapper / .data-column / .dc-row-*).
 *
 * Structure: flex-wrap container with N columns of M rows each.
 * Columns pack right-to-left via justify-content: flex-end.
 * Rows are right-aligned monospace numbers using dc-row-N classes
 * that enable per-row staggered color-cycling animations.
 *
 * In this phase the cascade is static (orange color, no animation).
 * Animation keyframes are present in CSS for future activation.
 *
 * Source of truth: https://www.thelcars.com/menu/
 *   - .data-cascade-wrapper → flex row, wrap, justify-content: flex-end
 *   - .data-column → grid, 9 rows each
 *   - .dc-row-1 through .dc-row-7 → staggered animation classes
 *
 * Props:
 *   columns    — number of data columns (default 24)
 *   rows       — rows per column (default 9, must be ≤ rowClassCount * 2)
 *   color      — cascade text color (default '#f80', LCARS orange)
 *   fontSize   — row font size (default '.9rem')
 *   rowHeight  — per-row height token (default 'calc(.75rem + 0.125rem)')
 *   data       — optional 2D array of strings; if omitted, reference
 *                placeholder values are used
 *   animate    — enable staggered color-cycling animation (default false)
 */

import { memo, useMemo } from "react";
import "./LcarsDataCascade.css";

/* ── Reference placeholder values from TheLCARS menu page ─────────── */

const REFERENCE_DATA: string[][] = [
  ["93", "1853", "24109", "7", "7024", "322", "4149", "86", "05"],
  ["21509", "68417", "80", "2048", "319825", "46233", "05", "2014", "30986"],
  ["585101", "25403", "31219", "752", "0604", "21048", "293612", "534082", "206"],
  ["2107853", "12201972", "24487255", "30412", "98", "4024161", "888", "35045462", "41520257"],
  ["33", "56", "04", "69", "41", "15", "25", "65", "21"],
  ["0223", "688", "28471", "21366", "8654", "31", "1984", "272", "21854"],
  ["633", "51166", "41699", "6188", "15033", "21094", "32881", "26083", "2143"],
  ["406822", "81205", "91007", "38357", "110", "2041", "312", "57104", "00708"],
  ["12073", "688", "21982", "20254", "55", "38447", "26921", "285", "30102"],
  ["21604", "15421", "25", "3808", "582031", "62311", "85799", "87", "6895"],
  ["72112", "101088", "604122", "126523", "86801", "8447", "210486", "LV426", "220655"],
  ["272448", "29620", "339048", "31802", "9859", "672304", "581131", "338", "70104"],
  ["16182", "711632", "102955", "2061", "5804", "850233", "833441", "465", "210047"],
  ["75222", "98824", "63", "858552", "696730", "307124", "58414", "209", "808044"],
  ["331025", "62118", "2700", "395852", "604206", "26", "309150", "885", "210411"],
  ["817660", "121979", "20019", "462869", "25002", "308", "52074", "33", "80544"],
  ["1070", "020478", "26419", "372122", "2623", "79", "90008", "8049", "251664"],
  ["900007", "704044", "982365", "25819", "385", "656214", "409", "218563", "527222"],
  ["80106", "1314577", "39001", "7162893", "12855", "57", "23966", "4", "6244009"],
  ["2352", "308", "928", "2721", "8890", "402", "540", "795", "23"],
  ["66880", "8675309", "821533", "249009", "51922", "600454", "9035768", "453571", "825064"],
  ["131488", "641212", "218035", "37", "6022", "82", "572104", "799324", "4404"],
  ["8807", "4481", "8915", "2104", "1681", "326", "446", "8337", "526"],
  ["593", "8057", "22", "23", "6722", "890", "2608", "7274", "2103"],
];

/**
 * Row class mapping — dc-row-1 through dc-row-7 cycle across the 9 rows.
 * Pattern from the reference site:
 *   row 0 → dc-row-1,  row 1 → dc-row-1,  row 2 → dc-row-2,
 *   row 3 → dc-row-3,  row 4 → dc-row-3,  row 5 → dc-row-4,
 *   row 6 → dc-row-5,  row 7 → dc-row-6,  row 8 → dc-row-7
 */
const ROW_CLASS_MAP = [
  "dc-row-1", "dc-row-1", "dc-row-2",
  "dc-row-3", "dc-row-3", "dc-row-4",
  "dc-row-5", "dc-row-6", "dc-row-7",
];

/* ── Props ─────────────────────────────────────────────────────────── */

export interface LcarsDataCascadeProps {
  columns?: number;
  rows?: number;
  color?: string;
  fontSize?: string;
  rowHeight?: string;
  data?: string[][];
  animate?: boolean;
  className?: string;
}

/* ── Component ─────────────────────────────────────────────────────── */

function LcarsDataCascadeInner({
  columns = 24,
  rows = 9,
  color = "#f80",
  fontSize = ".9rem",
  rowHeight = "calc(.75rem + 0.125rem)",
  data,
  animate = false,
  className,
}: LcarsDataCascadeProps) {
  const colData = useMemo(() => {
    const src = data ?? REFERENCE_DATA;
    return Array.from({ length: columns }, (_, ci) => {
      const col = src[ci % src.length];
      return Array.from({ length: rows }, (_, ri) => col[ri % col.length]);
    });
  }, [columns, rows, data]);

  return (
    <div
      className={["lcars-data-cascade", animate && "lcars-data-cascade--animate", className]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--dc-color": color,
        "--dc-font-size": fontSize,
        "--dc-row-height": rowHeight,
      } as React.CSSProperties}
      aria-hidden="true"
      role="presentation"
    >
      {colData.map((col, ci) => (
        <div className="data-column" key={ci}>
          {col.map((val, ri) => (
            <span className={ROW_CLASS_MAP[ri % ROW_CLASS_MAP.length]} key={ri}>
              {val}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export const LcarsDataCascade = memo(LcarsDataCascadeInner);
export default LcarsDataCascade;
