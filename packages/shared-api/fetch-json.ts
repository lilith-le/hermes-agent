/**
 * Shared fetchJSON — session-token-aware, base-path-aware REST helper.
 *
 * This is the minimal subset needed for both dashboards to reach the
 * backend cleanly.  The default web frontend's richer version (login
 * redirect, stale-token reload, WS-ticket bridge) remains in
 * web/src/lib/api.ts for now; this extraction covers the common path.
 */

import { getBasePath, getSessionToken } from "@hermes/bootstrap";

const SESSION_HEADER = "X-Hermes-Session-Token";

export async function fetchJSON<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const BASE = getBasePath();

  // Attach session token to all /api/ requests.
  const headers = new Headers(init?.headers);
  const token = getSessionToken();
  if (token && !headers.has(SESSION_HEADER)) {
    headers.set(SESSION_HEADER, token);
  }

  const res = await fetch(`${BASE}${url}`, {
    ...init,
    headers,
    credentials: init?.credentials ?? "include",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status}: ${text}`);
  }
  return res.json();
}
