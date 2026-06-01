/**
 * LcarsNav — Left-panel-stack route control rail.
 *
 * Renders a vertical stack of full-width colored slabs based on the
 * classic LCARS `.left-frame` lower panel buttons (see thelcars.com/menu/).
 * Each item fills the entire rail width with its accent color — no pills,
 * split code-blocks, or dark-label pattern. Text format: "CODE-LABEL".
 *
 * Palette cycling gives each item a distinct color from the LCARS
 * family, matching the reference left-stack's multi-color rhythm.
 *
 * Designed to slot into LcarsFrame's nav-slot area.
 *
 * @see LcarsFrame.tsx — shell layout (nav slot)
 * @see lcars-tokens.ts — palette / semantic tokens
 * @see lcars-metrics.ts — rail width constants
 */

import { type KeyboardEvent } from "react";
import { PALETTE } from "./lcars-tokens";
import "./LcarsNav.css";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LcarsNavItem {
  /** Route path (e.g. "/sessions"). */
  path: string;
  /** Short 2–4 char code displayed in the slab (e.g. "SNS"). */
  code: string;
  /** Human-readable label (uppercased automatically). */
  label: string;
  /** Optional per-item accent override. */
  accentColor?: string;
}

export interface LcarsNavProps {
  /** Navigation items rendered top-to-bottom. */
  items: LcarsNavItem[];
  /** Currently active route path. */
  activePath: string;
  /** Callback when a nav item is selected. */
  onNavigate: (path: string) => void;
  /** Palette cycle — defaults to classic LCARS multi-color rhythm. */
  paletteCycle?: readonly string[];
  /** Override active item accent. Default: PALETTE.bluey. */
  activeColor?: string;
}

// ---------------------------------------------------------------------------
// Default palette cycle — derived from reference left-stack button colors
// ---------------------------------------------------------------------------

export const LCARS_NAV_DEFAULT_PALETTE_CYCLE: readonly string[] = [
  PALETTE.red,          // 03-111968 reference slab
  PALETTE.red,          // 04-041969 reference slab
  PALETTE.orange,       // 05-1701D reference slab
  PALETTE.butterscotch, // 06-071984 reference slab
  PALETTE.bluey,        // 07-081940 reference slab
  PALETTE.butterscotch, // 08-47148 reference slab
  PALETTE.red,          // 09-081966 reference slab
  PALETTE.orange,       // 10-31 reference slab
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function LcarsNav({
  items,
  activePath,
  onNavigate,
  paletteCycle = LCARS_NAV_DEFAULT_PALETTE_CYCLE,
  activeColor = PALETTE.bluey,
}: LcarsNavProps) {
  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, path: string) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onNavigate(path);
    }
  }

  // Normalize active comparison — match prefix so nested routes highlight parent.
  function isActive(itemPath: string): boolean {
    if (activePath === itemPath) return true;
    return activePath.startsWith(itemPath + "/");
  }

  return (
    <nav
      className="lcars-nav"
      aria-label="Main navigation"
      style={{
        "--_active": activeColor,
      } as React.CSSProperties}
    >
      {/* Segment stack — full-width colored slabs, flush to the rail top. */}
      <div className="lcars-nav__list" role="list">
        {items.map((item, idx) => {
          const active = isActive(item.path);
          const slabColor = item.accentColor ?? paletteCycle[idx % paletteCycle.length];

          return (
            <button
              key={item.path}
              type="button"
              role="listitem"
              className={`lcars-nav__item${active ? " lcars-nav__item--active" : ""}`}
              aria-current={active ? "page" : undefined}
              aria-label={`${item.code} — ${item.label}`}
              tabIndex={0}
              onClick={() => onNavigate(item.path)}
              onKeyDown={(e) => handleKeyDown(e, item.path)}
              style={{
                "--_slab-color": slabColor,
              } as React.CSSProperties}
            >
              <span className="lcars-nav__text">
                <span className="lcars-nav__code">{item.code}</span>
                <span className="lcars-nav__sep">-</span>
                <span className="lcars-nav__label">{item.label}</span>
              </span>
            </button>
          );
        })}
      </div>

    </nav>
  );
}
