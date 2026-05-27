/**
 * Tier 2 — lib/api/helpers/os/purchasing/_headers.ts
 *
 * Shared header-building helper for the OS Purchasing module.
 *
 * Centralises the required X-* identity headers + auth, picking values from the
 * Config object that core/config returns. Helpers compose these defaults with
 * any caller-supplied overrides before calling the service.
 *
 * Required headers per intermediate/purchase-order-journey/api.csv:
 *   X-User-Id, X-Website, X-Type-Id, X-Request-Id (and optional X-User-Type)
 */

import type { Config } from '@core/config/index.js';

export type HeaderMap = Record<string, string>;

export function purchasingHeaders(
  config: Config,
  overrides: HeaderMap = {},
): HeaderMap {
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

/** Vendor-portal variant — the api.csv shows the same headers but X-User-Type may differ. */
export function vendorPortalHeaders(
  config: Config,
  overrides: HeaderMap = {},
): HeaderMap {
  return purchasingHeaders(config, { 'X-User-Type': 'VENDOR', ...overrides });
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
      continue;
    } else {
      out[k] = v as string | number | boolean;
    }
  }
  return out;
}
