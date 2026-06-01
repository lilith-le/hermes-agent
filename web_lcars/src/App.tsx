import { SEMANTIC, SURFACE, PALETTE } from "./lcars-tokens";
import { useEffect, useState } from "react";
import { isAuthRequired } from "@hermes/bootstrap";
import { getStatus, type StatusResponse } from "@hermes/api";
import LcarsShell from "./LcarsShell";
import type { LcarsNavItem } from "./LcarsNav";

// ---------------------------------------------------------------------------
// Navigation items — route codes inspired by LCARS panel button stacks
// ---------------------------------------------------------------------------

const NAV_ITEMS: LcarsNavItem[] = [
  { path: "/chat",       code: "01",  label: "Chat" },
  { path: "/sessions",   code: "02",  label: "Sessions" },
  { path: "/analytics",  code: "03",  label: "Analytics" },
  { path: "/models",     code: "04",  label: "Models" },
  { path: "/logs",       code: "05",  label: "Logs" },
  { path: "/cron",       code: "06",  label: "Cron" },
  { path: "/skills",     code: "07",  label: "Skills" },
  { path: "/plugins",    code: "08",  label: "Plugins" },
  { path: "/profiles",   code: "09",  label: "Profiles" },
  { path: "/config",     code: "10",  label: "Config" },
  { path: "/env",        code: "11",  label: "Keys" },
  { path: "/docs",       code: "12",  label: "Docs" },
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
    ? "Home"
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
    window.history.pushState(null, "", basePath + path);
  }

  return (
    <LcarsShell
      navItems={NAV_ITEMS}
      activePath={activePath}
      onNavigate={handleNavigate}
      routeTitle={routeTitle}
      routeCode={routeCode}
      version={status?.version}
      basePath={basePath}
      authStatus={String(isAuthRequired())}
      gatewayStatus={
        status
          ? { running: status.gateway_running, label: status.gateway_running ? "ACTIVE" : "STOPPED" }
          : undefined
      }
      sessionCount={status ? String(status.active_sessions) : undefined}
    >
      {/* Bootstrap info block — plain content area */}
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

      {/* Placeholder identity banner */}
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
          HERMES LCARS
        </div>
        <div style={{ color: SEMANTIC.textMuted }}>
          Phase 2 — shell composition • page content pending
        </div>
      </div>
    </LcarsShell>
  );
}
