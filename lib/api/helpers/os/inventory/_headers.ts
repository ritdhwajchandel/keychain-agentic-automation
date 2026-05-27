/**
 * Tier 2 — lib/api/helpers/os/inventory/_headers.ts
 *
 * Shared header-building helper for the OS Inventory module.
 *
 * Centralises the required X-* identity headers + auth, picking values from the
 * Config object that core/config (src/config) returns. Helpers compose these
 * defaults with any caller-supplied overrides before calling the service.
 */

import type { Config } from '@core/config/index.js';

export type HeaderMap = Record<string, string>;

export function inventoryHeaders(config: Config, overrides: HeaderMap = {}): HeaderMap {
  const base: HeaderMap = {
    accept: 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'X-User-Id': config.headers.userId,
    'X-Website': config.headers.website,
    'X-User-Type': 'MANUFACTURER',
    'X-Type-Id': config.headers.typeId,
    'X-Request-Id': config.headers.requestId || String(Date.now()),
  };
  if (config.api.basicAuth) {
    base['Authorization'] = config.api.basicAuth;
  }
  return { ...base, ...overrides };
}

/** Drop entries whose value is undefined or null — for query params. */
export function filterUndefined<T extends Record<string, unknown>>(
  obj: T | undefined,
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!obj) return out;
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      if (v.length === 0) continue;
      out[k] = v.join(',');
    } else if (typeof v === 'object') {
      // Leave nested objects out — caller should flatten if needed.
      continue;
    } else {
      out[k] = v as string | number | boolean;
    }
  }
  return out;
}
