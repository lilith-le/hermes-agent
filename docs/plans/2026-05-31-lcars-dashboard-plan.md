# Hermes LCARS Dashboard Implementation Plan

> **For Hermes:** Use `software-development/phased-dashboard-theming` during execution. Do not self-approve visual phases. Stop at each review gate and wait for explicit human approval before proceeding.

**Goal:** Add a second Hermes dashboard that runs beside the current dashboard on a different port, reuses the existing FastAPI/backend API surface, and presents an LCARS-first frontend derived from the TheLCARS.com template.

**Architecture:** Keep one backend codepath in `hermes_cli/web_server.py`, but make the served SPA build selectable. Preserve the current dashboard frontend in `web/` and add a separate LCARS frontend in `web_lcars/` with its own build output directory. Expose frontend selection from the CLI so operators can run both dashboards concurrently on different ports while hitting the same backend endpoints and auth logic.

**Tech Stack:** FastAPI/Uvicorn server (`hermes_cli/web_server.py`), React 19 + Vite frontend, shared dashboard REST/WebSocket API in `web/src/lib/api.ts`, LCARS design language derived from https://www.thelcars.com/menu/ and `classic-260527.css` motifs (segmented rails, rounded elbows, Antonio-style condensed typography, black background, orange/lilac/blue/red control bands, numeric data cascades).

---

## What the codebase already supports

Observed in the repository:

- Current frontend source: `web/`
- Current build target: `web/vite.config.ts` → `../hermes_cli/web_dist`
- Current backend server: `hermes_cli/web_server.py`
- Current CLI entrypoint: `hermes_cli/main.py::cmd_dashboard`
- The server already injects runtime bootstrap data into `index.html`:
  - `window.__HERMES_SESSION_TOKEN__`
  - `window.__HERMES_BASE_PATH__`
  - `window.__HERMES_AUTH_REQUIRED__`
  - `window.__HERMES_DASHBOARD_EMBEDDED_CHAT__`
- The SPA already expects shared backend APIs through `web/src/lib/api.ts`
- Existing theme/plugin system is useful, but the user requirement is stronger than a theme swap: this should be an entirely different frontend, not just a preset layered onto `web/src/App.tsx`

## Non-negotiable constraints

1. **Do not replace the current dashboard.** The existing dashboard must keep working on its current frontend.
2. **Reuse server-side code.** No forked FastAPI app, no duplicated REST handlers.
3. **Separate port.** The LCARS dashboard must be launchable independently, e.g. `9119` for current UI and `9121` for LCARS.
4. **LCARS template is first-class.** The frontend must be built around LCARS shell geometry and interaction patterns, not merely recolored cards.
5. **Human review gates are mandatory.** Visual phases stop for inspection.

---

## Recommended implementation shape

### Frontend split

Create a second frontend workspace:

- New: `web_lcars/`
- Build output: `hermes_cli/web_dist_lcars/`

Reasoning:

- Keeps the current dashboard frontend stable.
- Makes the LCARS shell free to diverge structurally from `web/src/App.tsx`.
- Still shares API contracts and runtime bootstrap conventions.

### Shared client substrate

Extract reusable browser-side API/bootstrap logic into a shared package or source subtree, then import it from both frontends.

Recommended shared paths:

- New shared browser runtime:
  - `web_shared/lib/api.ts`
  - `web_shared/lib/dashboard-flags.ts`
  - `web_shared/types/`
- Or, if lower-churn is preferred, move shared files under:
  - `web-common/src/lib/api.ts`
  - `web-common/src/lib/dashboard-flags.ts`
  - `web-common/src/types/`

This avoids duplicating:

- REST helpers
- WebSocket auth bootstrap
- session token/base path handling
- dashboard response types

### Backend selection model

Add a frontend selector to the dashboard launcher.

Recommended operator surface:

- `hermes dashboard --frontend default --port 9119`
- `hermes dashboard --frontend lcars --port 9121`

Optional convenience alias later:

- `hermes dashboard-lcars --port 9121`

Implementation direction:

- Extend `hermes_cli/main.py` dashboard parser with `--frontend {default,lcars}`
- Refactor build logic so each frontend can declare:
  - source dir
  - dist dir
  - friendly label
- Refactor `hermes_cli/web_server.py` so `mount_spa(...)` and startup use a passed `web_dist` path instead of the current module-global `WEB_DIST`

This is the key server-side change that enables multiple frontends without duplicating API code.

---

## Phase plan

## Phase 1 — Frontend selection plumbing and dual-serve backend

**Objective:** Make the backend serve either frontend dist while keeping all API routes unchanged.

**Files:**
- Modify: `hermes_cli/main.py`
- Modify: `hermes_cli/web_server.py`
- Modify: `web/vite.config.ts`
- Create: `web_lcars/package.json`
- Create: `web_lcars/vite.config.ts`
- Create: `web_lcars/tsconfig.json`
- Create: `web_lcars/index.html`
- Create: `web_lcars/src/main.tsx`
- Create: shared browser runtime path (`web_shared/...` or `web-common/...`)
- Test: `tests/hermes_cli/test_web_server.py`
- Test: new tests near `tests/hermes_cli/test_dashboard_*.py`

**Work items:**
1. Replace module-global frontend dist assumptions in `hermes_cli/web_server.py` with an explicit `web_dist: Path` input.
2. Refactor `mount_spa(app)` into something like `mount_spa(app, web_dist=..., app_label=...)`.
3. Add a frontend registry in `hermes_cli/main.py`, for example:
   - `default` → `web/` → `hermes_cli/web_dist`
   - `lcars` → `web_lcars/` → `hermes_cli/web_dist_lcars`
4. Extend `_build_web_ui(...)` so it can build either frontend source dir instead of assuming only `web/`.
5. Add CLI flag `--frontend` on `hermes dashboard`.
6. Ensure `--skip-build` verifies the correct dist for the selected frontend.
7. Keep all existing `/api/*` and `/api/pty` behavior identical.
8. Add tests confirming the selected dist's `index.html` is the one served.

**Verification:**
- Run the existing dashboard on one port.
- Run the LCARS placeholder frontend on another port.
- Confirm both answer `/api/status` correctly.
- Confirm changing frontend selection does not alter backend route availability.

**Commands:**
- `python -m hermes_cli.main dashboard --frontend default --port 9119 --no-open`
- `python -m hermes_cli.main dashboard --frontend lcars --port 9121 --no-open`
- `curl -I http://127.0.0.1:9119/`
- `curl -I http://127.0.0.1:9121/`
- `curl http://127.0.0.1:9119/api/status`
- `curl http://127.0.0.1:9121/api/status`
- Relevant pytest targets for server/frontend selection

**Review gate:**
- Human checks that the second frontend launches independently and the original dashboard is unaffected.
- No LCARS styling review yet; this phase is plumbing only.

---

## Phase 2 — LCARS shell foundation from the reference template

**Objective:** Build the LCARS shell as a first-class layout system before styling page content.

**Files:**
- Create/modify: `web_lcars/src/App.tsx`
- Create: `web_lcars/src/index.css`
- Create: `web_lcars/src/components/LcarsShell.tsx`
- Create: `web_lcars/src/components/LcarsFrame.tsx`
- Create: `web_lcars/src/components/LcarsDataCascade.tsx`
- Create: `web_lcars/src/components/LcarsNav.tsx`
- Create: `web_lcars/src/components/LcarsTopBanner.tsx`
- Create: `web_lcars/src/components/LcarsRouteBand.tsx`
- Create: `web_lcars/src/theme/lcars-tokens.ts`
- Create: `web_lcars/src/theme/lcars-metrics.ts`

**LCARS requirements to embody here:**
- Black page background.
- Thick rounded elbow geometry and segmented color rails.
- Condensed display typography approximating the TheLCARS template.
- Header/banner strip with route title and operational metadata.
- Data cascade columns and numeric readouts.
- Distinct control bands in LCARS palette families:
  - lilac / violet
  - orange / butterscotch / peach
  - blue / bluey
  - red / tomato
- Template-driven spacing and band proportions, not generic dashboard cards.

**Work items:**
1. Translate LCARS template primitives into React components rather than raw page-specific HTML copies.
2. Create a token layer that mirrors the reference CSS semantics:
   - background
   - frame colors
   - nav colors
   - band heights
   - elbow radii
   - data-cascade sizing
3. Build a responsive shell that degrades cleanly below desktop widths.
4. Implement route/title/readout bands so every page inherits the LCARS framing automatically.
5. Keep page content areas intentionally plain in this phase; focus on chrome only.

**Verification:**
- Build and run the LCARS frontend.
- Manually inspect shell geometry at desktop and mobile widths.
- Confirm route changes preserve shell and update title/readout framing.

**Commands:**
- `cd web_lcars && npm install && npm run build`
- `python -m hermes_cli.main dashboard --frontend lcars --port 9121 --no-open`

**Human review gate:**
Approve or reject the LCARS shell based on:
- silhouette reads as LCARS immediately
- palette usage matches the reference spirit
- navigation feels like LCARS controls rather than generic sidebar tabs
- shell chrome is satisfactory before any page content restyle begins

Do not start Phase 3 without explicit approval.

---

## Phase 3 — Shared navigation, routing, and live backend integration inside the LCARS shell

**Objective:** Connect the LCARS frontend to the real Hermes backend using shared client code.

**Files:**
- Create/modify: `web_lcars/src/lib/...` imports from shared runtime
- Create: `web_lcars/src/pages/SessionsPage.tsx`
- Create: `web_lcars/src/pages/LogsPage.tsx`
- Create: `web_lcars/src/pages/ModelsPage.tsx`
- Create: `web_lcars/src/pages/CronPage.tsx`
- Create: `web_lcars/src/pages/ProfilesPage.tsx`
- Create: `web_lcars/src/pages/ConfigPage.tsx`
- Create: `web_lcars/src/pages/EnvPage.tsx`
- Create: `web_lcars/src/pages/SkillsPage.tsx`
- Create: `web_lcars/src/pages/AnalyticsPage.tsx`
- Optionally defer: `web_lcars/src/pages/ChatPage.tsx`

**Work items:**
1. Reuse the shared API/bootstrap module rather than copying `web/src/lib/api.ts` logic.
2. Recreate the route set needed for parity with the current dashboard.
3. Render page bodies inside LCARS content frames.
4. Preserve auth/session/base-path behavior from the existing dashboard.
5. Keep feature parity prioritized over deep visual polish.
6. Decide whether Chat launches in this phase or Phase 5; PTY/WebSocket complexity may justify deferral.

**Verification:**
- Sessions load from real backend.
- Logs, config, env, analytics, cron, and models read successfully.
- Mutation-heavy pages use the same backend APIs as the original dashboard.

**Commands:**
- `curl http://127.0.0.1:9121/api/status`
- `curl http://127.0.0.1:9121/api/sessions`
- `curl http://127.0.0.1:9121/api/config`
- targeted UI smoke interactions against the running LCARS port

**Human review gate:**
- Confirm the LCARS shell still feels correct with real data in place.
- Confirm the page hierarchy and navigation labels are understandable.
- Approve which pages need deeper LCARS treatment in the next phase.

---

## Phase 4 — LCARS treatment of repeated panels, lists, and controls

**Objective:** Restyle common data surfaces so the app no longer looks like LCARS chrome wrapped around generic widgets.

**Files:**
- Create: `web_lcars/src/components/LcarsPanel.tsx`
- Create: `web_lcars/src/components/LcarsList.tsx`
- Create: `web_lcars/src/components/LcarsKeyValuePanel.tsx`
- Create: `web_lcars/src/components/LcarsStatusPills.tsx`
- Create: `web_lcars/src/components/LcarsActionRow.tsx`
- Modify: LCARS page components created in Phase 3

**Work items:**
1. Replace generic cards with LCARS panels and segmented bands.
2. Convert status chips, action bars, and section headers into LCARS idioms.
3. Standardize repeated content surfaces so pages share one LCARS component language.
4. Keep usability and readability ahead of perfect screen-accurate mimicry.

**Verification:**
- Compare at least Sessions, Config, Logs, and Cron pages after the shared-surface rewrite.
- Confirm scroll behavior, dense data readability, and keyboard access remain acceptable.

**Human review gate:**
- Approve the repeated panel language.
- Confirm the dashboard now reads as a cohesive LCARS application, not only an LCARS frame.

---

## Phase 5 — Embedded chat, polish, and dual-dashboard operational docs

**Objective:** Finish parity-sensitive features and document how to run both dashboards together.

**Files:**
- Create/modify: `web_lcars/src/pages/ChatPage.tsx` if included
- Modify: `website/docs/user-guide/features/web-dashboard.md`
- Create or modify: docs for frontend selection / dual-dashboard launch
- Add tests for frontend selection and any chat-specific behavior

**Work items:**
1. Decide whether the LCARS dashboard includes the embedded chat tab.
2. If yes, wire `/api/pty` using the same shared bootstrap/auth approach.
3. Document dual-launch examples.
4. Add screenshots or review evidence notes if appropriate.
5. Add smoke-test commands for both dashboards running concurrently.

**Verification:**
- Run both dashboards at once.
- Confirm the original dashboard still behaves identically.
- Confirm the LCARS dashboard is independently usable.

**Commands:**
- `python -m hermes_cli.main dashboard --frontend default --port 9119 --no-open`
- `python -m hermes_cli.main dashboard --frontend lcars --port 9121 --no-open`
- `curl http://127.0.0.1:9119/api/status`
- `curl http://127.0.0.1:9121/api/status`

**Final review gate:**
- Human signs off that the LCARS dashboard is ready to coexist with the existing dashboard.

---

## Suggested execution order inside the code

1. `hermes_cli/web_server.py` refactor to support injected dist path
2. `hermes_cli/main.py` frontend registry and `--frontend`
3. `web_lcars/` scaffold + independent build output
4. shared browser runtime extraction
5. LCARS shell
6. route/page wiring
7. shared panels and controls
8. optional embedded chat
9. docs/tests/polish

---

## Acceptance criteria

A phase-complete implementation should satisfy all of the following:

- Existing dashboard still launches unchanged.
- LCARS dashboard launches on a separate port.
- Both use the same backend API implementation.
- LCARS frontend is structurally distinct from the current frontend.
- TheLCARS.com reference is visible in shell geometry, typography, and interaction framing.
- Human review gates controlled progression between visual phases.

---

## Risks and mitigations

### Risk: backend/frontend coupling hidden in `web/`
**Mitigation:** extract only the runtime API/bootstrap substrate first; do not attempt to share every component.

### Risk: `WEB_DIST` global in `web_server.py` prevents clean dual frontend support
**Mitigation:** make dist selection explicit and local to startup/mount functions in Phase 1.

### Risk: LCARS look becomes a recolor of the current app
**Mitigation:** use a separate frontend root and separate shell component tree.

### Risk: visual work proceeds too far without inspection
**Mitigation:** stop after Phase 2, Phase 3, and Phase 4 for explicit approval.

### Risk: Chat/PTY integration bloats early phases
**Mitigation:** defer to Phase 5 unless it is required earlier.

---

## Recommended first implementation slice

If execution starts immediately, begin with this minimum slice:

1. Add `--frontend` support.
2. Make `web_server.py` serve a caller-selected dist path.
3. Scaffold `web_lcars/` to a placeholder page that proves separate serving on a new port.
4. Stop for review before doing any LCARS shell work.

That yields the lowest-risk checkpoint and proves the shared-backend/separate-frontend architecture before any visual investment.
