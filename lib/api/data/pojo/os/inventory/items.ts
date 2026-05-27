/**
 * Tier 2 — lib/api/data/pojo/os/inventory/items.ts
 *
 * API contract types for the /inventory/items endpoint group.
 * See intermediate/api.csv (POST /inventory/items, GET /inventory/items,
 * GET /inventory/items/{id}).
 *
 * RULES (architecture.md §4a):
 *  - POJOs define request/response interfaces and enums only.
 *  - No default values, builders or logic.
 */

export type ItemType =
  | 'RAW_MATERIAL'
  | 'PACKAGING'
  | 'FINISHED_GOODS'
  | 'SEMI_FINISHED_GOODS'
  | 'SUPPLIES'
  | 'PACKAGING_COMPONENT'
  | 'VENDOR_ITEM';

export type ItemStatus = 'ACTIVE' | 'INACTIVE' | 'DELETED' | 'ARCHIVED' | 'DRAFT';
export type SourceType = 'CATALOG' | 'CUSTOM';
export type StorageRequirement = 'AMBIENT' | 'REFRIGERATED' | 'FROZEN';
export type IngredientFunction = 'ACTIVE' | 'INACTIVE';

export interface ItemCreateRequest {
  name: string;
  itemType: ItemType;
  defaultUnit: string;
  sourceType?: SourceType;
  perishable?: boolean;
  storageRequirement?: StorageRequirement;
  defaultShelfLifeDays?: number;
  expirationAlertDays?: number;
  ingredientFunction?: IngredientFunction;
}

export interface ItemMasterResponse {
  id: string;
  name: string;
  productId: string;
  itemType: ItemType;
  status: ItemStatus;
  category?: string;
  sourceType?: SourceType;
  perishable?: boolean;
  tags?: string[];
  itemKinds?: string[];
  storageRequirement?: StorageRequirement;
  internalLot?: string;
  externalLot?: string;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  pageNumber?: number;
}

export interface ItemListQueryParams {
  page?: number;
  size?: number;
  sort?: string[];
  search?: string;
  itemTypes?: ItemType[];
  itemType?: ItemType;
  category?: string;
  itemCategoryIds?: string;
  sourceType?: SourceType[];
  perishable?: boolean;
  statuses?: ItemStatus[];
  tags?: string[];
  itemKinds?: string[];
  storageRequirement?: StorageRequirement;
  lowStock?: boolean;
  hasPotency?: boolean;
  includeServiceItems?: boolean;
}
