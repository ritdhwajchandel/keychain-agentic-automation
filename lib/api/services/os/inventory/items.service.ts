/**
 * Tier 2 — lib/api/services/os/inventory/items.service.ts
 *
 * "Dumb pipe" service for /inventory/items endpoints.
 *
 * RULES (architecture.md §4a):
 *  - Build URL + verb only.
 *  - Pass payload/params/headers through verbatim.
 *  - Return raw ApiResponse — no envelope unwrapping, no expect(), no retry.
 *  - All cleanup / merging happens in the helper layer.
 */

import { executeRequest } from '@core/api/client.js';
import type { ApiRequest, ApiResponse } from '@core/types/index.js';

export interface RequestOptions {
  headers: Record<string, string>;
  baseUrl: string;
  query?: Record<string, string | number | boolean>;
  body?: unknown;
}

function buildUrl(base: string, path: string, query?: RequestOptions['query']): string {
  const trimmed = base.replace(/\/+$/, '');
  const fullPath = path.startsWith('/') ? path : `/${path}`;
  let url = `${trimmed}${fullPath}`;
  if (query && Object.keys(query).length > 0) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      params.set(k, String(v));
    }
    url += `?${params.toString()}`;
  }
  return url;
}

function send(method: ApiRequest['method'], path: string, opts: RequestOptions): Promise<ApiResponse> {
  const request: ApiRequest = {
    method,
    url: buildUrl(opts.baseUrl, path, opts.query),
    headers: opts.headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  };
  return executeRequest(request);
}

export class ItemsService {
  /** POST /inventory/items */
  create(opts: RequestOptions): Promise<ApiResponse> {
    return send('POST', '/inventory/items', opts);
  }

  /** GET /inventory/items */
  list(opts: RequestOptions): Promise<ApiResponse> {
    return send('GET', '/inventory/items', opts);
  }

  /** GET /inventory/items/{id} */
  get(id: string, opts: RequestOptions): Promise<ApiResponse> {
    return send('GET', `/inventory/items/${encodeURIComponent(id)}`, opts);
  }
}
