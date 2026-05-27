/**
 * Tier 2 — lib/api/helpers/os/purchasing/purchase-order.helper.ts
 *
 * Test-facing orchestration for the /purchase-order endpoint group.
 *
 * RULES (architecture.md §4a):
 *  - Merge identity headers and filter undefined params before calling service.
 *  - Unwrap envelopes / extract content from paginated responses.
 *  - Provide convenience methods that tests use (create, update, sendToVendor…)
 *  - Helpers are the ONLY test-facing surface — tests must not import the
 *    underlying service.
 */

import type { Config } from '@core/config/index.js';
import type { ApiResponse } from '@core/types/index.js';
import {
  PurchaseOrderService,
  type RequestOptions,
} from '../../../services/os/purchasing/purchase-order.service.js';
import type {
  PurchaseOrderCreateRequest,
  PurchaseOrderUpdateRequest,
  PurchaseOrderStatusUpdateRequest,
  PurchaseOrderActionRequest,
  PurchaseOrderResponse,
  PurchaseOrderListQueryParams,
  PurchaseOrderStatus,
  PurchaseOrderAction,
  PagedPurchaseOrderResponse,
} from '../../../data/pojo/os/purchasing/purchase-order.js';
import {
  filterUndefined,
  purchasingHeaders,
  vendorPortalHeaders,
} from './_headers.js';
import {
  buildPurchaseOrderCreate,
  buildStatusUpdate,
  buildAction,
} from '../../../data/builders/os/purchasing/purchase-order.js';

export interface BaseRequestOptions {
  headers?: Record<string, string>;
  raw?: boolean;
}

export interface ListPurchaseOrdersOptions extends BaseRequestOptions {
  queryParams?: PurchaseOrderListQueryParams;
}

/** A 2xx-only assertion the helpers use after each service call. */
function assertOk(res: ApiResponse, action: string): ApiResponse {
  if (res.status < 200 || res.status >= 300) {
    throw new Error(
      `Purchase order ${action} failed [${res.status} ${res.statusText}]: ${JSON.stringify(
        res.data,
      ).slice(0, 400)}`,
    );
  }
  return res;
}

/** Pull the inner object/array from common envelope shapes (BaseResponse.payload). */
function unwrap<T>(res: ApiResponse): T {
  const data = res.data;
  if (data == null) return data as T;
  if (typeof data === 'object' && 'payload' in data) {
    return (data as { payload: T }).payload;
  }
  return data as T;
}

export class PurchaseOrderHelper {
  private readonly service = new PurchaseOrderService();

  constructor(private readonly config: Config) {}

  private buildOpts(extra: Partial<RequestOptions> = {}): RequestOptions {
    return {
      baseUrl: this.config.api.baseUrl,
      headers: purchasingHeaders(this.config, extra.headers),
      query: extra.query,
      body: extra.body,
    };
  }

  private buildVendorOpts(extra: Partial<RequestOptions> = {}): RequestOptions {
    return {
      baseUrl: this.config.api.baseUrl,
      headers: vendorPortalHeaders(this.config, extra.headers),
      query: extra.query,
      body: extra.body,
    };
  }

  // ─── List / Get ────────────────────────────────────────────────────────────

  /** GET /purchase-order — list with filters. */
  async list(
    opts: ListPurchaseOrdersOptions = {},
  ): Promise<PagedPurchaseOrderResponse> {
    const query = filterUndefined({
      page: 0,
      size: 50,
      ...opts.queryParams,
    });
    const res = await this.service.list(
      this.buildOpts({ headers: opts.headers, query }),
    );
    if (opts.raw) return res as unknown as PagedPurchaseOrderResponse;
    return unwrap<PagedPurchaseOrderResponse>(assertOk(res, 'list'));
  }

  /** GET /purchase-order/{id}. */
  async get(
    poReferenceId: string,
    opts: BaseRequestOptions = {},
  ): Promise<PurchaseOrderResponse> {
    const res = await this.service.get(
      poReferenceId,
      this.buildOpts({ headers: opts.headers }),
    );
    if (opts.raw) return res as unknown as PurchaseOrderResponse;
    return unwrap<PurchaseOrderResponse>(assertOk(res, 'get'));
  }

  // ─── Create / Update / Delete ──────────────────────────────────────────────

  /** POST /purchase-order — create a draft PO. */
  async create(
    payload: PurchaseOrderCreateRequest,
    opts: BaseRequestOptions = {},
  ): Promise<PurchaseOrderResponse> {
    const res = await this.service.create(
      this.buildOpts({ body: payload, headers: opts.headers }),
    );
    if (opts.raw) return res as unknown as PurchaseOrderResponse;
    return unwrap<PurchaseOrderResponse>(assertOk(res, 'create'));
  }

  /**
   * Convenience: best-effort create. Used in step W-01 where the test just
   * needs *a* draft PO to drive UI assertions. Returns null on failure rather
   * than throwing (the spec falls back to UI-only flow).
   */
  async createForVendor(
    vendorReferenceId: string,
  ): Promise<PurchaseOrderResponse | null> {
    if (!vendorReferenceId) return null;
    try {
      const payload = buildPurchaseOrderCreate({ vendorReferenceId });
      return await this.create(payload);
    } catch (err) {
      console.warn(
        `   [purchase-order.helper] create skip: ${(err as Error).message}`,
      );
      return null;
    }
  }

  /** PUT /purchase-order/{id} — update items, costs, discounts, etc. */
  async update(
    poReferenceId: string,
    payload: PurchaseOrderUpdateRequest,
    opts: BaseRequestOptions = {},
  ): Promise<PurchaseOrderResponse> {
    const res = await this.service.update(
      poReferenceId,
      this.buildOpts({ body: payload, headers: opts.headers }),
    );
    if (opts.raw) return res as unknown as PurchaseOrderResponse;
    return unwrap<PurchaseOrderResponse>(assertOk(res, 'update'));
  }

  /** DELETE /purchase-order/{id} — soft delete. */
  async delete(
    poReferenceId: string,
    opts: BaseRequestOptions = {},
  ): Promise<void> {
    const res = await this.service.delete(
      poReferenceId,
      this.buildOpts({ headers: opts.headers }),
    );
    if (!opts.raw) assertOk(res, 'delete');
  }

  // ─── Workflow / Status ─────────────────────────────────────────────────────

  /** PUT /purchase-order/status/{id} — direct status update. */
  async updateStatus(
    poReferenceId: string,
    status: PurchaseOrderStatus,
    comments?: string,
    opts: BaseRequestOptions = {},
  ): Promise<PurchaseOrderResponse> {
    const payload: PurchaseOrderStatusUpdateRequest = buildStatusUpdate(
      status,
      comments,
    );
    const res = await this.service.updateStatus(
      poReferenceId,
      this.buildOpts({ body: payload, headers: opts.headers }),
    );
    if (opts.raw) return res as unknown as PurchaseOrderResponse;
    return unwrap<PurchaseOrderResponse>(assertOk(res, 'updateStatus'));
  }

  /** POST /purchase-order/{id}/action — workflow action (SEND_TO_VENDOR etc). */
  async performAction(
    poReferenceId: string,
    actionType: PurchaseOrderAction,
    comments?: string,
    opts: BaseRequestOptions = {},
  ): Promise<PurchaseOrderResponse> {
    const payload: PurchaseOrderActionRequest = buildAction(actionType, comments);
    const res = await this.service.action(
      poReferenceId,
      this.buildOpts({ body: payload, headers: opts.headers }),
    );
    if (opts.raw) return res as unknown as PurchaseOrderResponse;
    return unwrap<PurchaseOrderResponse>(assertOk(res, 'action'));
  }

  /** Convenience: W-06 — send to vendor. */
  sendToVendor(
    poReferenceId: string,
    comments?: string,
  ): Promise<PurchaseOrderResponse> {
    return this.performAction(poReferenceId, 'SEND_TO_VENDOR', comments);
  }

  /** Convenience: W-12b — manager accepts the order. */
  accept(
    poReferenceId: string,
    comments?: string,
  ): Promise<PurchaseOrderResponse> {
    return this.performAction(poReferenceId, 'MARK_ACCEPTED', comments);
  }

  // ─── Vendor portal ─────────────────────────────────────────────────────────

  /** GET /purchase-order/vendor/{vendorReferenceId} — POs visible to a vendor. */
  async vendorList(
    vendorReferenceId: string,
    opts: ListPurchaseOrdersOptions = {},
  ): Promise<PagedPurchaseOrderResponse> {
    const query = filterUndefined({ page: 0, size: 50, ...opts.queryParams });
    const res = await this.service.vendorList(
      vendorReferenceId,
      this.buildVendorOpts({ headers: opts.headers, query }),
    );
    if (opts.raw) return res as unknown as PagedPurchaseOrderResponse;
    return unwrap<PagedPurchaseOrderResponse>(assertOk(res, 'vendorList'));
  }

  /**
   * Convenience: find the first PO by reference id within a vendor's list.
   * Used by step T-10 / T-14 to verify the vendor sees the PO.
   */
  async findInVendorList(
    vendorReferenceId: string,
    poReferenceId: string,
  ): Promise<PurchaseOrderResponse | undefined> {
    const page = await this.vendorList(vendorReferenceId);
    return page.content.find((p) => p.poReferenceId === poReferenceId);
  }
}
