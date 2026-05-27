/**
 * Tier 2 — lib/api/data/builders/os/purchasing/purchase-order.ts
 *
 * Test data builders for purchase-order create/update requests.
 *
 * RULES (architecture.md §4a):
 *  - Pure functions that build payloads (no HTTP, no `expect()`, no Playwright).
 *  - Accept an option object for overrides; return POJO-typed payloads.
 */

import type {
  PurchaseOrderCreateRequest,
  PurchaseOrderUpdateRequest,
  PurchaseOrderLineItem,
  PurchaseOrderStatusUpdateRequest,
  PurchaseOrderActionRequest,
  PurchaseOrderStatus,
  PurchaseOrderAction,
  Discount,
} from '../../../pojo/os/purchasing/purchase-order.js';

/** Generate a unique run id usable as a name suffix. */
export function newRunId(): string {
  const timestamp = Math.floor(Date.now() / 1000);
  const random = Math.random().toString(36).slice(2, 8);
  return `${timestamp}-${random}`;
}

export interface BuildPurchaseOrderCreateOverrides
  extends Partial<PurchaseOrderCreateRequest> {
  runId?: string;
}

/**
 * Build a default purchase-order create payload, accepting overrides.
 * Default values follow the Request_Body example column in
 * intermediate/purchase-order-journey/api.csv.
 */
export function buildPurchaseOrderCreate(
  overrides: BuildPurchaseOrderCreateOverrides = {},
): PurchaseOrderCreateRequest {
  // Default: one-month-from-now in epoch millis.
  const oneMonthLater = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const defaults: PurchaseOrderCreateRequest = {
    vendorReferenceId: '',
    items: [],
    expectedDeliveryDate: oneMonthLater,
    currency: 'USD',
  };
  const { runId: _omit, ...rest } = overrides;
  return { ...defaults, ...rest };
}

/**
 * Build a PO line-item with sensible defaults. The {lineItemDetails} parameter
 * referenced by step W-05 maps to (itemId, quantity, unitPrice).
 */
export function buildLineItem(
  overrides: Partial<PurchaseOrderLineItem> = {},
): PurchaseOrderLineItem {
  const quantity = overrides.quantity ?? 10;
  const unitPrice = overrides.unitPrice ?? 100;
  return {
    itemId: overrides.itemId ?? `ITEM-${newRunId()}`,
    quantity,
    unitPrice,
    totalPrice: overrides.totalPrice ?? quantity * unitPrice,
  };
}

/**
 * Build an update payload that adds items + costs/discounts. Used by step W-02
 * and W-03 (items, then costs & discounts).
 */
export function buildPurchaseOrderUpdate(
  overrides: Partial<PurchaseOrderUpdateRequest> = {},
): PurchaseOrderUpdateRequest {
  const defaults: PurchaseOrderUpdateRequest = {
    items: [buildLineItem()],
    discount: { value: 0, type: 'FLAT' },
    shippingCost: 0,
    taxes: 0,
    currency: 'USD',
  };
  return { ...defaults, ...overrides };
}

/** Build a status-update payload (used by W-06, W-10, W-12b). */
export function buildStatusUpdate(
  status: PurchaseOrderStatus,
  comments?: string,
): PurchaseOrderStatusUpdateRequest {
  return { status, comments: comments ?? `Transition to ${status}` };
}

/** Build an action payload (used by W-06, W-10, W-12b). */
export function buildAction(
  actionType: PurchaseOrderAction,
  comments?: string,
): PurchaseOrderActionRequest {
  return { actionType, comments: comments ?? `Performing ${actionType}` };
}

/** Convenience: build a discount object. */
export function buildDiscount(value: number, type: Discount['type'] = 'FLAT'): Discount {
  return { value, type };
}
