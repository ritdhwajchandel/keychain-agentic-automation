/**
 * Tier 2 — lib/api/helpers/os/inventory/warehouses.helper.ts
 *
 * Test-facing orchestration for warehouse/facility list + dropdown.
 */

import type { Config } from '@core/config/index.js';
import type { ApiResponse } from '@core/types/index.js';
import { WarehousesService } from '../../../services/os/inventory/warehouses.service.js';
import type { RequestOptions } from '../../../services/os/inventory/items.service.js';
import type {
  WarehouseDropdownItem,
  WarehousePagedResponse,
  WarehouseQueryParams,
} from '../../../data/pojo/os/inventory/warehouses.js';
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
    throw new Error(`Warehouses ${action} failed [${res.status}]: ${JSON.stringify(res.data).slice(0, 400)}`);
  }
  return res;
}

export interface ListWarehousesOptions {
  queryParams?: WarehouseQueryParams;
  headers?: Record<string, string>;
  raw?: boolean;
}

export class WarehousesHelper {
  private readonly service = new WarehousesService();

  constructor(private readonly config: Config) {}

  private buildOpts(extra: Partial<RequestOptions> = {}): RequestOptions {
    return {
      baseUrl: this.config.api.baseUrl,
      headers: inventoryHeaders(this.config, extra.headers),
      query: extra.query,
    };
  }

  async list(opts: ListWarehousesOptions = {}): Promise<WarehousePagedResponse> {
    const query = filterUndefined({ page: 0, size: 100, ...opts.queryParams });
    const res = await this.service.list(this.buildOpts({ headers: opts.headers, query }));
    if (opts.raw) return res as unknown as WarehousePagedResponse;
    return unwrap<WarehousePagedResponse>(assertOk(res, 'list'));
  }

  async dropdown(opts: ListWarehousesOptions = {}): Promise<WarehouseDropdownItem[]> {
    const query = filterUndefined({ ...opts.queryParams });
    const res = await this.service.dropdown(this.buildOpts({ headers: opts.headers, query }));
    if (opts.raw) return res as unknown as WarehouseDropdownItem[];
    return unwrap<WarehouseDropdownItem[]>(assertOk(res, 'dropdown'));
  }
}
