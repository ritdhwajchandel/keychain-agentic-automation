/**
 * Tier 2 — lib/api/data/pojo/os/inventory/lots.ts
 *
 * POJOs for /inventory/lots and /inventory/lots/by-inventory/{id} endpoints.
 */

import type { ItemType, ItemStatus, PagedResponse } from './items.js';

export interface LotResponse {
  lotId: string;
  lotNumber: string;
  inventoryId?: string;
  type: ItemType;
  status: ItemStatus;
  onHand: number;
  available: number;
  expiryDate?: string;
  manufactureDate?: string;
  storageLocation?: string;
}

export type LotsPagedResponse = PagedResponse<LotResponse>;

export interface LotsQueryParams {
  page?: number;
  size?: number;
  sort?: string[];
  lotNumber?: string;
  facilityIds?: string[];
}
