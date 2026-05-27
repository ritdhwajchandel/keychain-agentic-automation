/**
 * Tier 2 — lib/api/data/pojo/os/purchasing/purchase-order.ts
 *
 * API contract types for the /purchase-order endpoint group.
 * See intermediate/purchase-order-journey/api.csv (POST /purchase-order,
 * GET /purchase-order, GET /purchase-order/{id}, PUT /purchase-order/{id},
 * PUT /purchase-order/status/{id}, POST /purchase-order/{id}/action,
 * GET /purchase-order/vendor/{vendorReferenceId}).
 *
 * RULES (architecture.md §4a):
 *  - POJOs define request/response interfaces and enums only.
 *  - No default values, builders or logic.
 */

export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'VENDOR_REVIEW'
  | 'NEEDS_REVIEW'
  | 'CLIENT_REVIEW'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'CLOSED';

export type DiscountType = 'FLAT' | 'PERCENT';

export type PurchaseOrderAction =
  | 'SEND_TO_VENDOR'
  | 'APPROVE'
  | 'REJECT'
  | 'MARK_ACCEPTED'
  | 'SUBMIT_FOR_REVIEW';

export interface PurchaseOrderLineItem {
  itemId: string;
  quantity: number;
  unitPrice: number;
  totalPrice?: number;
}

export interface Discount {
  value: number;
  type: DiscountType;
}

export interface PurchaseOrderCreateRequest {
  vendorReferenceId: string;
  facilityId?: number | string;
  items?: PurchaseOrderLineItem[];
  expectedDeliveryDate?: number;
  currency?: string;
}

export interface PurchaseOrderUpdateRequest {
  items?: PurchaseOrderLineItem[];
  discount?: Discount;
  shippingCost?: number;
  taxes?: number;
  currency?: string;
  expectedDeliveryDate?: number;
}

export interface PurchaseOrderStatusUpdateRequest {
  status: PurchaseOrderStatus;
  comments?: string;
}

export interface PurchaseOrderActionRequest {
  actionType: PurchaseOrderAction;
  comments?: string;
}

export interface PurchaseOrderResponse {
  poReferenceId: string;
  vendorReferenceId: string;
  vendorName?: string;
  facilityId?: number | string;
  status: PurchaseOrderStatus;
  items: PurchaseOrderLineItem[];
  subtotal?: number;
  total?: number;
  shippingCost?: number;
  taxes?: number;
  discount?: Discount;
  currency?: string;
  orderDate?: number;
  expectedDeliveryDate?: number;
}

export interface PurchaseOrderListQueryParams {
  status?: PurchaseOrderStatus[];
  vendorReferenceId?: string;
  search?: string;
  searchTerm?: string;
  invoiceDateFrom?: number;
  invoiceDateTo?: number;
  deliveryDateFrom?: number;
  deliveryDateTo?: number;
  facilityIds?: string[] | number[];
  page?: number;
  size?: number;
  sort?: string[];
}

export interface PagedPurchaseOrderResponse {
  content: PurchaseOrderResponse[];
  totalElements: number;
  totalPages: number;
  pageNumber?: number;
}
