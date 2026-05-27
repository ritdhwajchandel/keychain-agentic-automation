/**
 * Tier 3 — tests/os/inventory/steps/test1.steps.ts
 *
 * Step-definition module that mirrors intermediate/steps.csv for
 * features/test1.feature. This file is structured so a BDD runner (e.g.
 * playwright-bdd) can pick up Given/When/Then handlers via these exports.
 *
 * It is intentionally pure-function shaped — no `test.extend()` here — so
 * the same handlers can be unit-tested in isolation. The spec file
 * (`test1.spec.ts`) calls these for the actual orchestrated run.
 *
 * Layer rules:
 *  - Imports only `core/` (src/config, src/auth) and `lib/`.
 *  - Never imports from another `tests/` file.
 */

import type { Page } from '@playwright/test';
import type { Config } from '@core/config/index.js';
import { InventoryStockPage } from '@lib/ui/pages/os/inventory/stock.page.js';
import { ItemsHelper } from '@core/api/helpers/os/inventory/items.helper.js';
import type { ItemType } from '@core/api/data/pojo/os/inventory/items.js';

export interface StepCtx {
  page: Page;
  config: Config;
  stock: InventoryStockPage;
  items: ItemsHelper;
}

export function makeCtx(page: Page, config: Config): StepCtx {
  return {
    page,
    config,
    stock: new InventoryStockPage(page),
    items: new ItemsHelper(config),
  };
}

// ─── Given ───────────────────────────────────────────────────────────────────

/** G-01 — I am authenticated as a {actorRole} */
export async function givenAuthenticatedAs(_ctx: StepCtx, _role: string): Promise<void> {
  // Auth is provided by the `authenticatedPage` fixture; nothing to do here.
}

/** G-02 — the {moduleName} module is open */
export async function givenModuleIsOpen(ctx: StepCtx, _moduleName: string): Promise<void> {
  // Module open is implicit until W-01 navigates; left as a no-op placeholder.
  await ctx.page.waitForLoadState('domcontentloaded');
}

/** G-03 — at least {n} items of types {types} exist */
export async function givenItemsExist(
  ctx: StepCtx,
  _count: number,
  types: ItemType[],
): Promise<void> {
  await ctx.items.seedItemMix(types);
}

// ─── When ────────────────────────────────────────────────────────────────────

/** W-01 — I navigate to {moduleName} and open the {pageName} page */
export async function whenOpenStockPage(ctx: StepCtx): Promise<void> {
  await ctx.stock.openStockPage();
}

/** W-02 — I click each tab in the following list */
export async function whenClickEachTab(ctx: StepCtx, tabs: string[]): Promise<void> {
  for (const t of tabs) await ctx.stock.clickTab(t);
}

/** W-03 — I type {itemName} in the {fieldName} field */
export async function whenTypeInSearch(ctx: StepCtx, text: string): Promise<void> {
  await ctx.stock.typeInSearch(text);
}

/** W-04 — I clear the search and type a name that does not exist */
export async function whenSearchNonExistent(ctx: StepCtx): Promise<void> {
  await ctx.stock.clearSearch();
  await ctx.stock.typeInSearch(`__no_such_item_${Date.now()}__`);
}

/** W-05 — I click the {dropdownName} dropdown and select {selectionType} */
export async function whenSelectFacility(ctx: StepCtx): Promise<void> {
  await ctx.stock.selectFirstFacility();
}

/** W-06 — I click the expand arrow next to the {itemReference} */
export async function whenExpandFirstRow(ctx: StepCtx): Promise<void> {
  await ctx.stock.expandFirstRow();
}

// ─── Then ────────────────────────────────────────────────────────────────────

/** T-01 — the following columns are visible */
export async function thenColumnsVisible(ctx: StepCtx, columns: string[]): Promise<void> {
  await ctx.stock.assertColumnsVisible(columns);
}

/** T-03 — the "All" tab shows every item */
export async function thenAllTabHasItems(ctx: StepCtx): Promise<void> {
  await ctx.stock.clickTab('All');
  await ctx.stock.assertHasResults(0);
}

/** T-05 — an empty state is shown */
export async function thenEmptyState(ctx: StepCtx): Promise<void> {
  await ctx.stock.assertEmptyState();
}
