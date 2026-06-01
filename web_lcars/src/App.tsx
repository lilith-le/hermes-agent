import { PALETTE, SEMANTIC, SURFACE } from "./lcars-tokens";
import { useEffect, useState } from "react";
import { isAuthRequired } from "@hermes/bootstrap";
import { getStatus, type StatusResponse } from "@hermes/api";
import LcarsFrame from "./LcarsFrame";
import LcarsTopBanner from "./LcarsTopBanner";
import LcarsRouteBand, { RouteBandCell } from "./LcarsRouteBand";
import LcarsNav, { type LcarsNavItem } from "./LcarsNav";
import LcarsDataCascade from "./LcarsDataCascade";

// ---------------------------------------------------------------------------
// Navigation items — reference-faithful left-panel-stack control language
// Uses 2-digit codes with lowercase labels matching TheLCARS.com/menu/ format
// ---------------------------------------------------------------------------

const NAV_ITEMS: LcarsNavItem[] = [
  { path: "/chat",       code: "01",  label: "chat" },
  { path: "/sessions",   code: "02",  label: "sessions" },
  { path: "/analytics",  code: "03",  label: "analytics" },
  { path: "/models",     code: "04",  label: "models" },
  { path: "/logs",       code: "05",  label: "logs" },
  { path: "/cron",       code: "06",  label: "cron" },
  { path: "/skills",     code: "07",  label: "skills" },
  { path: "/plugins",    code: "08",  label: "plugins" },
  { path: "/profiles",   code: "09",  label: "profiles" },
  { path: "/config",     code: "10",  label: "config" },
  { path: "/env",        code: "11",  label: "keys" },
  { path: "/docs",       code: "12",  label: "docs" },
];

interface AppProps {
  frontend: string;
  basePath: string;
  currentPath: string;
}

export default function App({ frontend, basePath, currentPath }: AppProps) {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activePath, setActivePath] = useState(currentPath);

  const activeNavItem = NAV_ITEMS.find((item) => (
    activePath === item.path || activePath.startsWith(item.path + "/")
  ));
  const routeTitle = activeNavItem?.label ?? (activePath === "/"
    ? "home"
    : activePath.replace(/^\//, "").replace(/[-_/]+/g, " "));
  const routeCode = activeNavItem?.code ?? "00";

  useEffect(() => {
    let cancelled = false;
    getStatus()
      .then((data) => {
        if (!cancelled) setStatus(data);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleNavigate(path: string) {
    setActivePath(path);
    // In a real routing setup this would use react-router navigate.
    window.history.pushState(null, "", basePath + path);
  }

  return (
    <LcarsFrame
      hasNav
      elbow={
        <LcarsNav
          items={NAV_ITEMS}
          activePath={activePath}
          onNavigate={handleNavigate}
        />
      }
      topBar={
        <LcarsTopBanner
          title="HERMES"
          subtitle={routeTitle}
          readout={status ? `${routeCode} • v${status.version}` : `${routeCode} • …`}
        />
      }
      bottomBar={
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
            HERMES LCARS • FRONTEND: {frontend}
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
      }
    >
      {/* Data cascade — dense numeric readout, hidden on narrow viewports */}
      <LcarsDataCascade />

      {/* Route metadata band — operational readout hooks */}
      <LcarsRouteBand>
        <RouteBandCell label="Code" value={routeCode} accentColor={PALETTE.orange} />
        <RouteBandCell label="Route" value={activePath} />
        <RouteBandCell label="Base" value={basePath || "/"} />
        <RouteBandCell label="Auth" value={String(isAuthRequired())} />
        <RouteBandCell
          label="Gateway"
          value={status ? (status.gateway_running ? "ACTIVE" : "STOPPED") : "…"}
          accentColor={status?.gateway_running ? SEMANTIC.statusOk : undefined}
        />
        <RouteBandCell label="Sessions" value={status ? String(status.active_sessions) : "…"} />
      </LcarsRouteBand>

      {/* Bootstrap info block */}
      <div
        style={{
          background: SURFACE.panelRaised,
          border: `2px solid ${PALETTE.orange}`,
          borderRadius: 8,
          padding: 20,
          fontFamily: "monospace",
          fontSize: 14,
          lineHeight: 1.8,
        }}
      >
        <div>
          <span style={{ color: SEMANTIC.textMuted }}>Frontend:</span>{" "}
          <span style={{ color: PALETTE.bluey }}>{frontend}</span>
        </div>
        <div>
          <span style={{ color: SEMANTIC.textMuted }}>Path:</span>{" "}
          <span style={{ color: PALETTE.lilac }}>{activePath}</span>
        </div>
        <div>
          <span style={{ color: SEMANTIC.textMuted }}>Base:</span>{" "}
          <span style={{ color: PALETTE.lilac }}>{basePath || "/"}</span>
        </div>
        <div>
          <span style={{ color: SEMANTIC.textMuted }}>Auth:</span>{" "}
          <span>{String(isAuthRequired())}</span>
        </div>
      </div>

      {/* Live backend status — fetched via @hermes/api */}
      <div
        data-testid="status-block"
        style={{
          background: SURFACE.panel,
          border: `2px solid ${PALETTE.bluey}`,
          borderRadius: 8,
          padding: 20,
          fontFamily: "monospace",
          fontSize: 13,
          lineHeight: 1.8,
        }}
      >
        <div style={{ color: PALETTE.orange, fontWeight: 700, marginBottom: 8 }}>
          BACKEND STATUS
        </div>
        {error && (
          <div style={{ color: SEMANTIC.statusError }}>Error: {error}</div>
        )}
        {!status && !error && (
          <div style={{ color: SEMANTIC.textMuted }}>Fetching status…</div>
        )}
        {status && (
          <>
            <div>
              <span style={{ color: SEMANTIC.textMuted }}>Version:</span>{" "}
              <span style={{ color: PALETTE.bluey }}>{status.version}</span>
            </div>
            <div>
              <span style={{ color: SEMANTIC.textMuted }}>Gateway:</span>{" "}
              <span style={{ color: status.gateway_running ? SEMANTIC.statusOk : SEMANTIC.statusError }}>
                {status.gateway_running ? "RUNNING" : "STOPPED"}
              </span>
            </div>
            <div>
              <span style={{ color: SEMANTIC.textMuted }}>Sessions:</span>{" "}
              <span style={{ color: PALETTE.lilac }}>{status.active_sessions}</span>
            </div>
            <div>
              <span style={{ color: SEMANTIC.textMuted }}>Config:</span>{" "}
              <span style={{ color: PALETTE.lilac }}>{status.config_path}</span>
            </div>
          </>
        )}
      </div>

      {/* Identity banner */}
      <div
        style={{
          flex: 1,
          background: SURFACE.panel,
          border: `2px solid ${PALETTE.bluey}`,
          borderRadius: 8,
          padding: 20,
          fontFamily: "monospace",
          fontSize: 13,
          color: PALETTE.bluey,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 4, color: PALETTE.orange }}>
          LCARS NAV
        </div>
        <div style={{ color: SEMANTIC.textMuted }}>
          Phase 2f — reference-faithful left-panel-stack control language
        </div>
      </div>
    </LcarsFrame>
  );
}
