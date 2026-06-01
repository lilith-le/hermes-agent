/**
 * Minimal shared REST client for Hermes dashboard frontends.
 *
 * Provides fetchJSON (session-token-aware, base-path-aware) and the
 * /api/status endpoint needed for Phase 1 live-status proof in both
 * the default and LCARS dashboards.
 *
 * Re-exports bootstrap flag readers so consumers can import from a
 * single "@hermes/api" source when they need both runtime flags AND
 * API calls.
 */

// ── Bootstrap re-exports ──────────────────────────────────────────────
export {
  getSessionToken,
  getBasePath,
  isAuthRequired,
  isEmbeddedChatEnabled,
} from "@hermes/bootstrap";

// ── Core REST client ──────────────────────────────────────────────────
export { fetchJSON } from "./fetch-json";

// ── API functions ─────────────────────────────────────────────────────
export { getStatus } from "./status";

// ── Types ─────────────────────────────────────────────────────────────
export type { StatusResponse, PlatformStatus } from "./status";
