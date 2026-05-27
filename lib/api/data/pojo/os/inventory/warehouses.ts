/**
 * Tier 2 — lib/api/data/pojo/os/inventory/warehouses.ts
 *
 * POJOs for warehouse / facility dropdown endpoints used by the Stock page filter.
 */

import type { PagedResponse } from './items.js';

export interface WarehouseDropdownItem {
  id: string;
  label: string;
  code?: string;
}

export interface WarehouseResponse {
  id: string;
  name: string;
  code: string;
  isActive?: boolean;
}

export type WarehousePagedResponse = PagedResponse<WarehouseResponse>;

export interface WarehouseQueryParams {
  page?: number;
  size?: number;
  isActive?: boolean;
  search?: string;
  facilityIds?: string[];
}
