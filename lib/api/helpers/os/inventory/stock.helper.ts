/**
 * Tier 2 — lib/api/helpers/os/inventory/stock.helper.ts
 *
 * Test-facing orchestration for the inventory stock endpoint.
 */

import type { Config } from '@core/config/index.js';
import type { ApiResponse } from '@core/types/index.js';
import { StockService } from '../../../services/os/inventory/stock.service.js';
import type { RequestOptions } from '../../../services/os/inventory/items.service.js';
import type {
  InventoryStockFilterRequest,
  InventoryStockResponse,
} from '../../../data/pojo/os/inventory/stock.js';
import { filterUndefined, inventoryHeaders } from './_headers.js';

export interface ListStockOptions {
  filters?: InventoryStockFilterRequest;
  pageable?: { page?: number; size?: number; sort?: string[] };
  facilityIds?: string[];
  headers?: Record<string, string>;
  raw?: boolean;
}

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
    throw new Error(
      `Inventory stock ${action} failed [${res.status} ${res.statusText}]: ${JSON.stringify(res.data).slice(0, 400)}`,
    );
  }
  return res;
}

export class StockHelper {
  private readonly service = new StockService();

  constructor(private readonly config: Config) {}

  private buildOpts(extra: Partial<RequestOptions> = {}): RequestOptions {
    return {
      baseUrl: this.config.api.baseUrl,
      headers: inventoryHeaders(this.config, extra.headers),
      query: extra.query,
    };
  }

  /** GET /inventory/stock — flatten filters + pageable into a query string. */
  async list(opts: ListStockOptions = {}): Promise<InventoryStockResponse> {
    const query = filterUndefined({
      page: opts.pageable?.page ?? 0,
      size: opts.pageable?.size ?? 50,
      search: opts.filters?.search,
      itemTypes: opts.filters?.itemTypes,
      statuses: opts.filters?.statuses,
      facilityIds: opts.facilityIds ?? opts.filters?.facilityIds,
    });
    const res = await this.service.list(this.buildOpts({ headers: opts.headers, query }));
    if (opts.raw) return res as unknown as InventoryStockResponse;
    return unwrap<InventoryStockResponse>(assertOk(res, 'list'));
  }
}
