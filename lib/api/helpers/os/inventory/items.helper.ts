/**
 * Tier 2 — lib/api/helpers/os/inventory/items.helper.ts
 *
 * Test-facing orchestration for the inventory items endpoint group.
 *
 * RULES (architecture.md §4a):
 *  - Merge identity headers and filter undefined params before calling service.
 *  - Unwrap envelopes / extract content from paginated responses.
 *  - Provide convenience methods that tests use (e.g. seedItems).
 *  - Helpers are the ONLY test-facing surface — tests must not import the
 *    underlying service.
 */

import type { Config } from '@core/config/index.js';
import type { ApiResponse } from '@core/types/index.js';
import { ItemsService, type RequestOptions } from '../../../services/os/inventory/items.service.js';
import { buildItemCreate, buildItemMix } from '../../../data/builders/os/inventory/items.js';
import type {
  ItemCreateRequest,
  ItemListQueryParams,
  ItemMasterResponse,
  ItemType,
  PagedResponse,
} from '../../../data/pojo/os/inventory/items.js';
import { filterUndefined, inventoryHeaders } from './_headers.js';

export interface BaseRequestOptions {
  headers?: Record<string, string>;
  raw?: boolean;
}

export interface ListItemsOptions extends BaseRequestOptions {
  queryParams?: ItemListQueryParams;
}

/** A 2xx-only assertion the helpers use after each service call. */
function assertOk(res: ApiResponse, action: string): ApiResponse {
  if (res.status < 200 || res.status >= 300) {
    throw new Error(
      `Inventory items ${action} failed [${res.status} ${res.statusText}]: ${JSON.stringify(
        res.data,
      ).slice(0, 400)}`,
    );
  }
  return res;
}

/** Pull the inner object/array from common envelope shapes. */
function unwrap<T>(res: ApiResponse): T {
  const data = res.data;
  if (data == null) return data as T;
  if (typeof data === 'object' && 'payload' in data) {
    return (data as { payload: T }).payload;
  }
  return data as T;
}

export class ItemsHelper {
  private readonly service = new ItemsService();

  constructor(private readonly config: Config) {}

  private buildOpts(extra: Partial<RequestOptions> = {}): RequestOptions {
    return {
      baseUrl: this.config.api.baseUrl,
      headers: inventoryHeaders(this.config, extra.headers),
      query: extra.query,
      body: extra.body,
    };
  }

  /** POST /inventory/items — create a single item. */
  async create(
    payload: ItemCreateRequest,
    opts: BaseRequestOptions = {},
  ): Promise<ItemMasterResponse> {
    const res = await this.service.create(
      this.buildOpts({ body: payload, headers: opts.headers }),
    );
    if (opts.raw) return res as unknown as ItemMasterResponse;
    return unwrap<ItemMasterResponse>(assertOk(res, 'create'));
  }

  /** Convenience: seed a mix of item types — used by step G-03. */
  async seedItemMix(
    types: ItemType[] = ['RAW_MATERIAL', 'PACKAGING', 'FINISHED_GOODS'],
  ): Promise<ItemMasterResponse[]> {
    const payloads = buildItemMix(types);
    const created: ItemMasterResponse[] = [];
    for (const payload of payloads) {
      try {
        created.push(await this.create(payload));
      } catch (err) {
        // Seeding is best-effort: existing items satisfy the precondition.
        console.warn(`   [items.helper] seed skip (${payload.itemType}): ${(err as Error).message}`);
      }
    }
    return created;
  }

  /** GET /inventory/items — list with filters. */
  async list(opts: ListItemsOptions = {}): Promise<PagedResponse<ItemMasterResponse>> {
    const query = filterUndefined({
      page: 0,
      size: 50,
      ...opts.queryParams,
    });
    const res = await this.service.list(this.buildOpts({ headers: opts.headers, query }));
    if (opts.raw) return res as unknown as PagedResponse<ItemMasterResponse>;
    return unwrap<PagedResponse<ItemMasterResponse>>(assertOk(res, 'list'));
  }
}

export { buildItemCreate };
