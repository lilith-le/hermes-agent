# LCARS implementation exceptions

This file records intentional deviations from the Canonical LCARS rules used by the LCARS dashboard. These exceptions are design decisions, not cleanup debt.

## Route-band horizontal cell exception

Scope:

- `web_lcars/src/LcarsRouteBand.tsx`
- `web_lcars/src/LcarsRouteBand.css`
- `.lcars-route-band`
- `.lcars-route-band__cell`
- `.lcars-route-band__cell--elbow-spacer`

Source baseline:

- First `lcars` branch commit: `3fb8c734c feat(lcars): add dedicated LCARS dashboard app and serve path`

Rule:

The route/status band should use the first-commit horizontal behavior: a left-flowing flex row of colored readout cells. The first cell is a decorative spacer that begins at the lower elbow/bridge zone, and the route metadata cells follow directly after it. Route path text and other readout text are contained inside colored boxes, not transparent right-aligned overlays.

The route band should retain this general shape:

```css
.lcars-route-band {
  display: flex;
  align-items: stretch;
}

.lcars-route-band__cell {
  background: var(--_cell-accent, var(--_accent));
  border-right: var(--bar-border);
}

.lcars-route-band__cell--elbow-spacer {
  flex: 0 0 clamp(88px, 10vw, 128px);
}
```

Reason:

The first-commit route-band horizontal layout is user-approved and takes precedence over the later canonical segmented-substrate overlay for this specific route readout band.

Important non-goal:

Do not alter the vertical spacing between `.lcars-frame__route-slot` and `.lcars-frame__content-slot` for this exception. Vertical spacing remains owned by `web_lcars/src/LcarsFrame.css` and should match the most recent commit behavior: `.lcars-frame__content-slot` keeps `margin-top: var(--divider-height)`.

Verification:

- `.lcars-frame__content-slot` computed `margin-top` resolves from `var(--divider-height)` in the current dashboard metrics.
- The measured vertical gap between `.lcars-frame__route-slot` and `.lcars-frame__content-slot` matches the divider-height gap.
- `.lcars-route-band` computed `display` is `flex`.
- `.lcars-route-band__cell` elements have non-transparent backgrounds.
- The route cell starts immediately after the decorative spacer, not at the far right of the band.
- Route path text is contained within a colored route cell.
