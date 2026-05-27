/**
 * Tier 2 — lib/api/services/os/inventory/lots.service.ts
 *
 * Dumb-pipe service for /inventory/lots endpoints.
 */

import { executeRequest } from '@core/api/client.js';
import type { ApiRequest, ApiResponse } from '@core/types/index.js';
import type { RequestOptions } from './items.service.js';

function buildUrl(base: string, path: string, query?: RequestOptions['query']): string {
  const trimmed = base.replace(/\/+$/, '');
  let url = `${trimmed}${path.startsWith('/') ? path : '/' + path}`;
  if (query && Object.keys(query).length > 0) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) params.set(k, String(v));
    url += `?${params.toString()}`;
  }
  return url;
}

export class LotsService {
  /** GET /inventory/lots */
  list(opts: RequestOptions): Promise<ApiResponse> {
    return executeRequest({
      method: 'GET',
      url: buildUrl(opts.baseUrl, '/inventory/lots', opts.query),
      headers: opts.headers,
    });
  }

  /** GET /inventory/lots/by-inventory/{inventoryId} */
  listByInventory(inventoryId: string, opts: RequestOptions): Promise<ApiResponse> {
    return executeRequest({
      method: 'GET',
      url: buildUrl(opts.baseUrl, `/inventory/lots/by-inventory/${encodeURIComponent(inventoryId)}`, opts.query),
      headers: opts.headers,
    });
  }
}
