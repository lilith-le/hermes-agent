/**
 * LcarsNav — Reference-faithful LCARS left-panel-stack control rail.
 *
 * Renders a vertical stack of pill-shaped route buttons matching the
 * TheLCARS.com/menu/ reference left-panel control language:
 *   - pill-shaped capsules (high border-radius)
 *   - different accent colors cycling through the LCARS palette
 *   - lowercase text with dash separator: "01-home", "02-sessions"
 *   - decorative sub-panels below the nav for visual massing
 *
 * Designed to slot into the LcarsFrame nav-slot area.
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
  /** Short 2-char numeric code (e.g. "01"). */
  code: string;
  /** Human-readable label (lowercase, displayed after dash). */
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
}

// ---------------------------------------------------------------------------
// Reference palette cycle — matches TheLCARS.com left-panel stack colors
// ---------------------------------------------------------------------------

export const LCARS_NAV_DEFAULT_PALETTE_CYCLE = [
  PALETTE.bluey,          // #8899ff
  PALETTE.butterscotch,   // #ff9966
  PALETTE.orange,         // #ff8800
  PALETTE.red,            // #cf4f4f
] as const;

// Decorative sub-panel colors and heights (reference-derived)
const SUB_PANELS = [
  { color: PALETTE.red,          height: 150, topLeftRadius: true },
  { color: PALETTE.red,          height: 127 },
  { color: PALETTE.orange,       height: 82 },
  { color: PALETTE.butterscotch, height: 167 },
  { color: PALETTE.bluey,        height: 156 },
  { color: PALETTE.butterscotch, height: 87 },
  { color: PALETTE.red,          height: 156 },
  { color: PALETTE.orange,       height: 173 },
] as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function LcarsNav({
  items,
  activePath,
  onNavigate,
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
    >
      {/* Pill-shaped nav buttons */}
      <div className="lcars-nav__list" role="list">
        {items.map((item, index) => {
          const active = isActive(item.path);
          const accent = item.accentColor ?? LCARS_NAV_DEFAULT_PALETTE_CYCLE[index % LCARS_NAV_DEFAULT_PALETTE_CYCLE.length];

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
                "--_item-accent": accent,
                "--_item-active-bg": active ? PALETTE.bluey : accent,
              } as React.CSSProperties}
            >
              {item.code}-{item.label}
            </button>
          );
        })}
      </div>

      {/* Decorative sub-panels — visual massing filler matching reference */}
      <div className="lcars-nav__subpanels" aria-hidden="true">
        {SUB_PANELS.map((panel, i) => (
          <div
            key={i}
            className={`lcars-nav__subpanel${panel.topLeftRadius ? " lcars-nav__subpanel--top-radius" : ""}`}
            style={{
              "--_panel-color": panel.color,
              "--_panel-height": `${panel.height}px`,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* Bottom filler — fills remaining rail space */}
      <div className="lcars-nav__filler" aria-hidden="true" />
    </nav>
  );
}
