import { Children, Fragment, isValidElement, type ReactNode } from "react";
import {
  BAR_CUT_OUT_WIDTH,
  BAR_CUT_WIDTH,
  BAR_SEGMENTS,
  TOP_SECTION_MIN_HEIGHT,
} from "./lcars-metrics";
import { PALETTE } from "./lcars-tokens";
import "./LcarsFrame.css";

export interface LcarsFrameProps {
  children: ReactNode;
  brand?: ReactNode;
  brandMeta?: ReactNode;
  banner?: ReactNode;
  routeBand?: ReactNode;
  nav?: ReactNode;
  cascade?: ReactNode;
  footer?: ReactNode;

  // Compatibility props from the early scaffold API.
  elbow?: ReactNode;
  hasNav?: boolean;
  topBar?: ReactNode;
  bottomBar?: ReactNode;
}

type SlotName = "cascade" | "routeBand";

function componentSlot(node: ReactNode): SlotName | null {
  if (!isValidElement(node)) return null;
  const type = node.type;
  if (typeof type === "string") return null;

  const slotTag = (type as { lcarsSlot?: string }).lcarsSlot;
  if (slotTag === "cascade" || slotTag === "routeBand") return slotTag;

  const componentName = (type as { displayName?: string; name?: string }).displayName ??
    (type as { displayName?: string; name?: string }).name ??
    null;

  if (componentName === "LcarsDataCascade") return "cascade";
  if (componentName === "LcarsRouteBand") return "routeBand";
  return null;
}

export default function LcarsFrame({
  children,
  brand,
  brandMeta,
  banner,
  routeBand,
  nav,
  cascade,
  footer,
  elbow,
  hasNav = false,
  topBar,
  bottomBar,
}: LcarsFrameProps) {
  const bannerSlot = banner ?? topBar;
  const navSlot = nav ?? (hasNav ? elbow : undefined);
  const brandSlot = brand ?? (!hasNav ? elbow : undefined) ?? "LCARS";
  const brandMetaSlot = brandMeta ?? "02 • LILITH";
  const footerSlot = footer ?? bottomBar;

  let cascadeSlot = cascade;
  let routeBandSlot = routeBand;
  const contentNodes: ReactNode[] = [];

  for (const node of Children.toArray(children)) {
    const slot = componentSlot(node);

    if (!cascadeSlot && slot === "cascade") {
      cascadeSlot = node;
      continue;
    }

    if (!routeBandSlot && slot === "routeBand") {
      routeBandSlot = node;
      continue;
    }

    contentNodes.push(node);
  }

  const contentSlot = contentNodes.length <= 1
    ? (contentNodes[0] ?? null)
    : <Fragment>{contentNodes}</Fragment>;

  const frameStyle = {
    "--_shell-gap": "0px",
    "--_top-section-min": `${TOP_SECTION_MIN_HEIGHT}px`,
    "--_bridge-h": "var(--bar-height)",
    "--_bridge-cut": `${BAR_CUT_WIDTH}%`,
    "--_bridge-cut-out": `${BAR_CUT_OUT_WIDTH}%`,
    "--_route-min-h": "var(--bar-height)",
    "--_bar-segment-leading": `${BAR_SEGMENTS.leading}%`,
    "--_bar-segment-notch": `${BAR_SEGMENTS.notch}%`,
    "--_bar-segment-bridge": `${BAR_SEGMENTS.bridge}%`,
    "--_bar-segment-tail": `${BAR_SEGMENTS.tail}%`,
    "--_elbow-radius": "var(--lcars-elbow-radius, 100px)",
    "--_bridge-1": PALETTE.bluey,
    "--_bridge-2": PALETTE.orange,
    "--_bridge-3": PALETTE.africanViolet,
    "--_bridge-4": PALETTE.africanViolet,
    "--_bridge-5": PALETTE.red,
    "--_cutout-accent": PALETTE.red,
  } as React.CSSProperties;

  return (
    <div className="lcars-frame lcars-app" style={frameStyle}>
      <section className="lcars-frame__top-left" aria-label="LCARS shell brand massing">
        <div className="lcars-frame__brand-slot">{brandSlot}</div>
        <div className="lcars-frame__brand-meta">{brandMetaSlot}</div>
      </section>

      <section className="lcars-frame__top-right" aria-label="LCARS top-right shell scaffold">
        {bannerSlot && <div className="lcars-frame__banner-slot">{bannerSlot}</div>}
        <div className="lcars-frame__cascade-slot">{cascadeSlot}</div>
        <div className="lcars-frame__bridge lcars-frame__bridge--top" aria-hidden="true">
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--1" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--2" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--3" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--4" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--5" />
        </div>
      </section>

      <aside className="lcars-frame__nav-slot" aria-label="LCARS left stack scaffold">
        {navSlot}
      </aside>

      <main className="lcars-frame__content-shell" aria-label="LCARS content well scaffold">
        <div className="lcars-frame__bridge" aria-hidden="true">
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--1" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--2" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--3" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--4" />
          <span className="lcars-frame__bridge-segment lcars-frame__bridge-segment--5" />
        </div>

        {routeBandSlot && (
          <div className="lcars-frame__route-slot">{routeBandSlot}</div>
        )}

        <div className="lcars-frame__content-slot">{contentSlot}</div>

        {footerSlot && (
          <footer className="lcars-frame__footer-slot">{footerSlot}</footer>
        )}
      </main>
    </div>
  );
}
