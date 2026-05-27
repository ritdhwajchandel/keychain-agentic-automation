/**
 * Tier 2 — lib/api/services/os/inventory/stock.service.ts
 *
 * Dumb-pipe service for /inventory/stock.
 */

import { executeRequest } from '@core/api/client.js';
import type { ApiRequest, ApiResponse } from '@core/types/index.js';
import type { RequestOptions } from './items.service.js';

function buildUrl(base: string, path: string, query?: RequestOptions['query']): string {
  const trimmed = base.replace(/\/+$/, '');
  let url = `${trimmed}${path.startsWith('/') ? path : '/' + path}`;
  if (query && Object.keys(query).length > 0) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      params.set(k, String(v));
    }
    url += `?${params.toString()}`;
  }
  return url;
}

export class StockService {
  /** GET /inventory/stock */
  list(opts: RequestOptions): Promise<ApiResponse> {
    const request: ApiRequest = {
      method: 'GET',
      url: buildUrl(opts.baseUrl, '/inventory/stock', opts.query),
      headers: opts.headers,
    };
    return executeRequest(request);
  }
}
