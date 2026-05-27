/**
 * Tier 2 — lib/api/services/os/purchasing/purchase-order.service.ts
 *
 * "Dumb pipe" service for /purchase-order endpoints.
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

function send(
  method: ApiRequest['method'],
  path: string,
  opts: RequestOptions,
): Promise<ApiResponse> {
  const request: ApiRequest = {
    method,
    url: buildUrl(opts.baseUrl, path, opts.query),
    headers: opts.headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  };
  return executeRequest(request);
}

export class PurchaseOrderService {
  /** GET /purchase-order */
  list(opts: RequestOptions): Promise<ApiResponse> {
    return send('GET', '/purchase-order', opts);
  }

  /** POST /purchase-order */
  create(opts: RequestOptions): Promise<ApiResponse> {
    return send('POST', '/purchase-order', opts);
  }

  /** GET /purchase-order/{id} */
  get(poReferenceId: string, opts: RequestOptions): Promise<ApiResponse> {
    return send('GET', `/purchase-order/${encodeURIComponent(poReferenceId)}`, opts);
  }

  /** PUT /purchase-order/{id} */
  update(poReferenceId: string, opts: RequestOptions): Promise<ApiResponse> {
    return send('PUT', `/purchase-order/${encodeURIComponent(poReferenceId)}`, opts);
  }

  /** DELETE /purchase-order/{id} */
  delete(poReferenceId: string, opts: RequestOptions): Promise<ApiResponse> {
    return send('DELETE', `/purchase-order/${encodeURIComponent(poReferenceId)}`, opts);
  }

  /** PUT /purchase-order/status/{id} */
  updateStatus(poReferenceId: string, opts: RequestOptions): Promise<ApiResponse> {
    return send(
      'PUT',
      `/purchase-order/status/${encodeURIComponent(poReferenceId)}`,
      opts,
    );
  }

  /** POST /purchase-order/{id}/action */
  action(poReferenceId: string, opts: RequestOptions): Promise<ApiResponse> {
    return send(
      'POST',
      `/purchase-order/${encodeURIComponent(poReferenceId)}/action`,
      opts,
    );
  }

  /** GET /purchase-order/vendor/{vendorReferenceId} */
  vendorList(vendorReferenceId: string, opts: RequestOptions): Promise<ApiResponse> {
    return send(
      'GET',
      `/purchase-order/vendor/${encodeURIComponent(vendorReferenceId)}`,
      opts,
    );
  }
}
