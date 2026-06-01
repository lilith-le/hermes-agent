/**
 * LcarsRouteBand — Operational metadata / readout band.
 *
 * Renders a horizontal strip below the top banner with labeled readout
 * slots. Inspired by the LCARS readout bands that sit between the
 * header chrome and the main content area.
 *
 * Each child is a readout cell. The band arranges them in a horizontal
 * flex row with the characteristic LCARS segmented spacing.
 *
 * This component provides hooks only — actual data population comes
 * from page-level components in later phases.
 *
 * @see LcarsTopBanner.tsx — route title above this band
 * @see lcars-metrics.ts — cascade sizing constants
 * @see https://www.thelcars.com/menu/ — source of truth
 */

import { Children, isValidElement, type CSSProperties, type ReactNode } from "react";
import { PALETTE } from "./lcars-tokens";
import "./LcarsRouteBand.css";

function getRouteBandSpacerAccent(children: ReactNode): string | undefined {
  for (const node of Children.toArray(children)) {
    if (!isValidElement(node)) continue;

    const type = node.type;
    const role = (type as { lcarsRole?: string }).lcarsRole;
    const componentName =
      (type as { displayName?: string; name?: string }).displayName ??
      (type as { displayName?: string; name?: string }).name ??
      null;

    if (role === "routeBandSpacer" || componentName === "RouteBandSpacer") {
      const accentColor = (node.props as { accentColor?: string }).accentColor;
      if (accentColor) return accentColor;
    }
  }

  return undefined;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LcarsRouteBandProps {
  /** Readout cells rendered left-to-right inside the band. */
  children?: ReactNode;

  /** Accent color for the canonical substrate's first segment and readout spacer. */
  accentColor?: string;

  /** Background override. Default: transparent (black page shows through). */
  background?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function LcarsRouteBand({
  children,
  accentColor = PALETTE.africanViolet,
  background,
}: LcarsRouteBandProps) {
  const resolvedAccent = getRouteBandSpacerAccent(children) ?? accentColor;

  return (
    <div
      className="lcars-route-band"
      style={{
        "--_accent": resolvedAccent,
        "--_bg": background ?? "transparent",
      } as CSSProperties}
    >
      <div className="lcars-route-band__segments" aria-hidden="true" role="presentation">
        <span className="lcars-route-band__segment lcars-route-band__segment--1" />
        <span className="lcars-route-band__segment lcars-route-band__segment--2" />
        <span className="lcars-route-band__segment lcars-route-band__segment--3" />
        <span className="lcars-route-band__segment lcars-route-band__segment--4" />
        <span className="lcars-route-band__segment lcars-route-band__segment--5" />
      </div>

      <div className="lcars-route-band__readouts">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components for readout cells
// ---------------------------------------------------------------------------

export interface RouteBandCellProps {
  /** Label text (uppercased automatically). */
  label: string;
  /** Value content. */
  value: ReactNode;
  /** Accent color for this cell's text. */
  accentColor?: string;
}

export interface RouteBandSpacerProps {
  /** Accent color used to seed the canonical substrate's first segment. */
  accentColor?: string;
}

/**
 * Marker child used to seed the lower LCARS substrate accent.
 */
export function RouteBandSpacer({ accentColor }: RouteBandSpacerProps) {
  return (
    <div
      className="lcars-route-band__cell lcars-route-band__cell--elbow-spacer"
      aria-hidden="true"
      role="presentation"
      style={accentColor ? { "--_cell-accent": accentColor } as CSSProperties : undefined}
    />
  );
}

/**
 * A single labeled readout cell for use inside LcarsRouteBand.
 */
export function RouteBandCell({ label, value, accentColor }: RouteBandCellProps) {
  return (
    <div
      className="lcars-route-band__cell"
      style={accentColor ? { "--_cell-accent": accentColor } as CSSProperties : undefined}
    >
      <span className="lcars-route-band__label">{label}</span>
      <span className="lcars-route-band__value">{value}</span>
    </div>
  );
}

LcarsRouteBand.displayName = "LcarsRouteBand";
(LcarsRouteBand as typeof LcarsRouteBand & { lcarsSlot?: string }).lcarsSlot = "routeBand";
(RouteBandSpacer as typeof RouteBandSpacer & { lcarsRole?: string }).lcarsRole = "routeBandSpacer";
