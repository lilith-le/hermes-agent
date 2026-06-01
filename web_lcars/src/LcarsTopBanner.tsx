/**
 * LcarsTopBanner — Route title banner for the LCARS top bar.
 *
 * Reference-faithful: reproduces the large right-aligned uppercase banner
 * from the TheLCARS menu page (`.banner` element — ~66px Antonio, weight 400,
 * text-align right, orange on black, with 19px bottom padding).
 *
 * Designed to slot into LcarsFrame's `topBar` / `banner` prop. Each page
 * provides its own `title`; the banner handles typography, alignment, and
 * the optional separator glyph.
 *
 * @see LcarsFrame.tsx — shell layout
 * @see LcarsRouteBand.tsx — metadata readout band below the banner
 * @see https://www.thelcars.com/menu/ — source of truth
 */

import { type ReactNode } from "react";
import { BANNER_TITLE_CLAMP } from "./lcars-metrics";
import { SEMANTIC } from "./lcars-tokens";
import "./LcarsTopBanner.css";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LcarsTopBannerProps {
  /** Primary route title (uppercased automatically). */
  title: string;

  /** Optional subtitle or system label rendered after a separator glyph. */
  subtitle?: string;

  /** Separator glyph between title and subtitle. Default: "•". */
  separator?: string;

  /** Optional trailing readout shown below the title line. */
  readout?: ReactNode;

  /** Override accent color. Default: SEMANTIC.textPrimary (orange). */
  accentColor?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function LcarsTopBanner({
  title,
  subtitle,
  separator = "•",
  readout,
  accentColor,
}: LcarsTopBannerProps) {
  const color = accentColor ?? SEMANTIC.textPrimary;

  return (
    <div
      className="lcars-top-banner"
      style={{
        "--_accent": color,
        "--_title-clamp": BANNER_TITLE_CLAMP,
      } as React.CSSProperties}
    >
      <div className="lcars-top-banner__title-line">
        <span className="lcars-top-banner__title">{title}</span>
        {subtitle && (
          <>
            <span className="lcars-top-banner__sep">{separator}</span>
            <span className="lcars-top-banner__subtitle">{subtitle}</span>
          </>
        )}
      </div>
      {readout && (
        <div className="lcars-top-banner__readout">{readout}</div>
      )}
    </div>
  );
}
