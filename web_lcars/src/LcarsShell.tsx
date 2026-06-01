/**
 * LcarsShell — LCARS structural shell composition.
 *
 * Assembles the canonical LCARS silhouette from Phase 2 structural pieces:
 *   - LcarsFrame (grid scaffold with brand massing, nav slot, content well)
 *   - LcarsTopBanner (route title banner, right-aligned Antonio)
 *   - LcarsRouteBand (operational readout band with colored cells)
 *   - LcarsNav (left-panel-stack route control rail)
 *   - LcarsDataCascade (top-right numeric zone — structural reservation only)
 *
 * Source of truth: https://www.thelcars.com/menu/
 *
 * Scope: shell chrome only. Page-specific content passes through as children
 * into the frame's content well. The data cascade zone is structurally
 * reserved but final fidelity (animation tuning, data population) is deferred
 * to the last Phase 2 task.
 *
 * @see LcarsFrame.tsx — grid scaffold
 * @see LcarsTopBanner.tsx — banner typography
 * @see LcarsRouteBand.tsx — readout band
 * @see LcarsNav.tsx — left-panel control rail
 * @see LcarsDataCascade.tsx — numeric cascade reservation
 */

import { type ReactNode } from "react";
import { PALETTE, SEMANTIC } from "./lcars-tokens";
import LcarsFrame from "./LcarsFrame";
import LcarsTopBanner from "./LcarsTopBanner";
import LcarsRouteBand, { RouteBandCell, RouteBandSpacer } from "./LcarsRouteBand";
import LcarsNav, { LCARS_NAV_DEFAULT_PALETTE_CYCLE, type LcarsNavItem } from "./LcarsNav";
import LcarsDataCascade from "./LcarsDataCascade";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LcarsShellProps {
  /** Navigation items for the left-panel-stack control rail. */
  navItems: LcarsNavItem[];

  /** Currently active route path. */
  activePath: string;

  /** Navigation callback. */
  onNavigate: (path: string) => void;

  /** Route display title shown in the top banner. */
  routeTitle: string;

  /** Route code (e.g. "01") for the banner readout. */
  routeCode: string;

  /** Application version string for the banner readout. */
  version?: string;

  /** Base path for route band display. */
  basePath: string;

  /** Auth status string for the route band. */
  authStatus: string;

  /** Gateway status for the route band. */
  gatewayStatus?: { running: boolean; label: string };

  /** Active session count for the route band. */
  sessionCount?: string;

  /**
   * Page content rendered inside the frame's content well.
   * Shell chrome (cascade, route band, footer) is owned by this component;
   * only page-specific panels and surfaces pass through here.
   */
  children?: ReactNode;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function LcarsShell({
  navItems,
  activePath,
  onNavigate,
  routeTitle,
  routeCode,
  version,
  basePath,
  authStatus,
  gatewayStatus,
  sessionCount,
  children,
}: LcarsShellProps) {
  const readout = version ? `${routeCode} \u2022 v${version}` : `${routeCode} \u2022 \u2026`;

  const gatewayAccent = gatewayStatus?.running ? SEMANTIC.statusOk : undefined;
  const gatewayLabel = gatewayStatus?.label ?? "\u2026";
  const topNavAccentColor = navItems[0]?.accentColor ?? LCARS_NAV_DEFAULT_PALETTE_CYCLE[0];

  return (
    <LcarsFrame
      hasNav
      elbow={
        <LcarsNav
          items={navItems}
          activePath={activePath}
          onNavigate={onNavigate}
        />
      }
      topBar={
        <LcarsTopBanner
          title="LILITH"
          subtitle={routeTitle}
          readout={readout}
        />
      }
      bottomBar={
        <ShellFooter />
      }
    >
      {/* Data cascade — structural reservation for the top-right numeric zone.
       * Final fidelity pass (animation, data population) is deferred. */}
      <LcarsDataCascade animated={false} />

      {/* Route metadata band — operational readout hooks */}
      <LcarsRouteBand>
        <RouteBandSpacer accentColor={topNavAccentColor} />
        <RouteBandCell label="Route" value={activePath} />
        <RouteBandCell label="Base" value={basePath || "/"} />
        <RouteBandCell label="Auth" value={authStatus} />
        <RouteBandCell
          label="Gateway"
          value={gatewayLabel}
          accentColor={gatewayAccent}
        />
        <RouteBandCell label="Sessions" value={sessionCount ?? "\u2026"} />
      </LcarsRouteBand>

      {/* Page content — plain content area for page-specific panels */}
      {children}
    </LcarsFrame>
  );
}

// ---------------------------------------------------------------------------
// Shell footer — minimal LCARS footer strip
// ---------------------------------------------------------------------------

function ShellFooter() {
  return (
    <>
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: "50%",
          background: PALETTE.orange,
        }}
      />
      <div style={{ fontSize: 11, color: SEMANTIC.textMuted }}>
        LILITH LCARS
      </div>
      <div style={{ flex: 1 }} />
      <div
        style={{
          height: 8,
          width: 200,
          background: PALETTE.lilac,
          borderRadius: 4,
        }}
      />
    </>
  );
}
