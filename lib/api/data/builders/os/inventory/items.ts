/**
 * Tier 2 — lib/api/data/builders/os/inventory/items.ts
 *
 * Test data builders for inventory item create requests.
 *
 * RULES (architecture.md §4a):
 *  - Pure functions that build payloads (no HTTP, no `expect()`, no Playwright).
 *  - Accept an option object for overrides; return POJO-typed payloads.
 */

import type { ItemCreateRequest, ItemType } from '../../../pojo/os/inventory/items.js';

/** Generate a unique run id usable as a name suffix. */
export function newRunId(): string {
  // Use short timestamp (seconds) + random suffix to stay under API name length limits
  const timestamp = Math.floor(Date.now() / 1000);
  const random = Math.random().toString(36).slice(2, 8);
  return `${timestamp}-${random}`;
}

export interface BuildItemCreateOverrides extends Partial<ItemCreateRequest> {
  runId?: string;
}

/**
 * Build a default RAW_MATERIAL item-create payload, accepting overrides.
 * Default values follow the Request_Body example column in intermediate/api.csv.
 */
export function buildItemCreate(overrides: BuildItemCreateOverrides = {}): ItemCreateRequest {
  const runId = overrides.runId ?? newRunId();
  const defaults: ItemCreateRequest = {
    name: `Test_Item_${runId}`,
    itemType: 'RAW_MATERIAL',
    defaultUnit: 'kg',
    sourceType: 'CUSTOM',
    perishable: true,
    storageRequirement: 'AMBIENT',
    defaultShelfLifeDays: 30,
    expirationAlertDays: 7,
    ingredientFunction: 'INACTIVE',
  };
  // `runId` is a builder helper, not part of the wire payload.
  const { runId: _omit, ...rest } = overrides;
  return { ...defaults, ...rest };
}

/**
 * Build a small variety of items spanning the requested itemTypes.
 *
 * The G-03 step ("at least 3 items of types Raw Material, Packaging, and
 * Finished Goods exist") asks for items across multiple types — this helper
 * returns one payload per type.
 */
export function buildItemMix(
  types: ItemType[] = ['RAW_MATERIAL', 'PACKAGING', 'FINISHED_GOODS'],
): ItemCreateRequest[] {
  return types.map((itemType) =>
    buildItemCreate({
      itemType,
      name: `Test_${itemType}_${newRunId()}`,
      perishable: itemType !== 'PACKAGING',
    }),
  );
}
