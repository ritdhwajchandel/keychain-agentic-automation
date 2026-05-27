/**
 * Tier 2 — lib/api/data/pojo/os/inventory/stock.ts
 *
 * POJOs for the GET /inventory/stock endpoint that powers the Stock page.
 */

import type { ItemType, ItemStatus, StorageRequirement, PagedResponse } from './items.js';

export interface InventoryStockFilterRequest {
  itemTypes?: ItemType[];
  statuses?: ItemStatus[];
  facilityIds?: string[];
  search?: string;
}

export interface InventoryStockPageable {
  page: number;
  size: number;
  sort?: string[];
}

export interface InventoryStockRow {
  inventoryId: string;
  itemName: string;
  productId: string;
  itemType: ItemType;
  status: ItemStatus;
  onHand: number;
  available: number;
  inProgress: number;
  allocated: number;
  onHold: number;
  rejected: number;
  expired: number;
  soonToExpire: number;
  ordered: number;
  entryDate: string;
  nextExpiry?: string;
  packDate?: string;
  storageLocation?: string;
  locationId?: string;
  avgUnitCost: number;
  defaultUnitPrice: number;
  recommendedRetailPrice?: number;
  perishable: boolean;
  internalLot?: string;
  externalLot?: string;
  storageRequirement?: StorageRequirement;
  tags: string[];
  lowStock: boolean;
}

export type InventoryStockResponse = PagedResponse<InventoryStockRow>;
