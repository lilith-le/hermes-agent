/**
 * /api/status types and endpoint — the first live-status proof for both
 * dashboards.
 */

import { fetchJSON } from "./fetch-json";

// ── Types ─────────────────────────────────────────────────────────────

export interface PlatformStatus {
  error_code?: string;
  error_message?: string;
  state: string;
  updated_at: string;
}

export interface StatusResponse {
  active_sessions: number;
  auth_required?: boolean;
  auth_providers?: string[];
  config_path: string;
  config_version: number;
  env_path: string;
  gateway_exit_reason: string | null;
  gateway_health_url: string | null;
  gateway_pid: number | null;
  gateway_platforms: Record<string, PlatformStatus>;
  gateway_running: boolean;
  gateway_state: string | null;
  gateway_updated_at: string | null;
  hermes_home: string;
  latest_config_version: number;
  release_date: string;
  version: string;
}

// ── Endpoint ──────────────────────────────────────────────────────────

/** Fetch the Hermes backend status. */
export function getStatus(): Promise<StatusResponse> {
  return fetchJSON<StatusResponse>("/api/status");
}
