/**
 * Shared bootstrap-flag readers for all Hermes dashboard frontends.
 *
 * The Python backend injects these globals into the served HTML at runtime.
 * This module centralises the Window declarations and typed readers so both
 * the default (`web`) and LCARS (`web_lcars`) frontends — as well as any
 * future frontends — share a single source of truth without importing
 * page/view/layout components.
 */

// ── Window augmentation ────────────────────────────────────────────────
declare global {
  interface Window {
    /** Ephemeral session token injected by the server on every restart. */
    __HERMES_SESSION_TOKEN__?: string;
    /** URL prefix when reverse-proxied (e.g. "/hermes"). Empty = root. */
    __HERMES_BASE_PATH__?: string;
    /** ``true`` when OAuth gate is engaged (public bind, no --insecure). */
    __HERMES_AUTH_REQUIRED__?: boolean;
    /** ``true`` when ``hermes dashboard --tui`` / ``HERMES_DASHBOARD_TUI=1``. */
    __HERMES_DASHBOARD_EMBEDDED_CHAT__?: boolean;
    /** @deprecated Older injected name; treated as on when true. */
    __HERMES_DASHBOARD_TUI__?: boolean;
  }
}

// ── Readers ────────────────────────────────────────────────────────────

/** Read the injected session token (empty string if absent). */
export function getSessionToken(): string {
  if (typeof window === "undefined") return "";
  return window.__HERMES_SESSION_TOKEN__ ?? "";
}

/** Read and normalise the base-path: leading slash, no trailing slash. */
export function getBasePath(): string {
  if (typeof window === "undefined") return "";
  const raw = window.__HERMES_BASE_PATH__ ?? "";
  if (!raw) return "";
  const withLead = raw.startsWith("/") ? raw : `/${raw}`;
  return withLead.replace(/\/+$/, "");
}

/** ``true`` when auth/OAuth gate is active. */
export function isAuthRequired(): boolean {
  if (typeof window === "undefined") return false;
  return window.__HERMES_AUTH_REQUIRED__ === true;
}

/** ``true`` when embedded TUI chat mode is active. */
export function isEmbeddedChatEnabled(): boolean {
  if (typeof window === "undefined") return false;
  if (window.__HERMES_DASHBOARD_EMBEDDED_CHAT__ === true) return true;
  return window.__HERMES_DASHBOARD_TUI__ === true;
}
