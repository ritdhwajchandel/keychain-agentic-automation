/**
 * Tier 2 — lib/api/helpers/os/inventory/lots.helper.ts
 *
 * Test-facing orchestration for /inventory/lots endpoints.
 */

import type { Config } from '@core/config/index.js';
import type { ApiResponse } from '@core/types/index.js';
import { LotsService } from '../../../services/os/inventory/lots.service.js';
import type { RequestOptions } from '../../../services/os/inventory/items.service.js';
import type {
  LotsPagedResponse,
  LotResponse,
  LotsQueryParams,
} from '../../../data/pojo/os/inventory/lots.js';
import { filterUndefined, inventoryHeaders } from './_headers.js';

function unwrap<T>(res: ApiResponse): T {
  const data = res.data;
  if (data == null) return data as T;
  if (typeof data === 'object' && 'payload' in data) {
    return (data as { payload: T }).payload;
  }
  return data as T;
}

function assertOk(res: ApiResponse, action: string): ApiResponse {
  if (res.status < 200 || res.status >= 300) {
    throw new Error(`Inventory lots ${action} failed [${res.status}]: ${JSON.stringify(res.data).slice(0, 400)}`);
  }
  return res;
}

export interface ListLotsOptions {
  queryParams?: LotsQueryParams;
  headers?: Record<string, string>;
  raw?: boolean;
}

export class LotsHelper {
  private readonly service = new LotsService();

  constructor(private readonly config: Config) {}

  private buildOpts(extra: Partial<RequestOptions> = {}): RequestOptions {
    return {
      baseUrl: this.config.api.baseUrl,
      headers: inventoryHeaders(this.config, extra.headers),
      query: extra.query,
    };
  }

  async list(opts: ListLotsOptions = {}): Promise<LotsPagedResponse> {
    const query = filterUndefined({ page: 0, size: 50, ...opts.queryParams });
    const res = await this.service.list(this.buildOpts({ headers: opts.headers, query }));
    if (opts.raw) return res as unknown as LotsPagedResponse;
    return unwrap<LotsPagedResponse>(assertOk(res, 'list'));
  }

  async listByInventory(
    inventoryId: string,
    opts: ListLotsOptions = {},
  ): Promise<LotResponse[] | LotsPagedResponse> {
    const query = filterUndefined({ ...opts.queryParams });
    const res = await this.service.listByInventory(
      inventoryId,
      this.buildOpts({ headers: opts.headers, query }),
    );
    if (opts.raw) return res as unknown as LotResponse[];
    return unwrap<LotResponse[] | LotsPagedResponse>(assertOk(res, 'listByInventory'));
  }
}
