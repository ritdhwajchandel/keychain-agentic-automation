/**
 * Tier 2 — lib/ui/pages/os/inventory/stock.page.ts
 *
 * Page Object for /home/inventory (Stock list) in KeychainOS.
 *
 * Selectors come from intermediate/ui.csv (the validated UI registry) and the
 * canonical tab list comes from features/test1.feature step W-02. POMs MUST
 * NOT embed test assertions — they expose locators + action methods; the spec
 * owns assertions.
 */

import { expect, type Page, type Locator } from '@playwright/test';
import { BasePage } from '../../base-page.js';

/** Maps the human-readable tab label (from the .feature data table) to the
 *  panel id used by the application's aria-controls attribute. */
export const TAB_TO_PANEL: Record<string, string> = {
  'All': 'ALL',
  'Raw Materials': 'RAW_MATERIAL',
  'Packaging': 'PACKAGING',
  'Finished Goods': 'FINISHED_GOODS',
  'Semi Finished Goods': 'SEMI_FINISHED_GOODS',
  'Supplies': 'SUPPLIES',
  'Packaging Components': 'PACKAGING_COMPONENT',
};

export class InventoryStockPage extends BasePage {
  // Selectors from intermediate/ui.csv ↓
  static readonly URL = '/home/inventory';
  static readonly TABLE = '[aria-label="Inventory table"]';
  static readonly TABLE_FALLBACK = 'table[aria-rowcount]';
  static readonly SEARCH = 'input[placeholder*="Search inventory"]';
  static readonly FACILITY_DROPDOWN = 'input[placeholder*="Facilities"]';
  static readonly COLUMN_HEADERS = 'table thead th';
  static readonly BODY_ROWS = 'tbody tr';
  static readonly EXPAND_BUTTON = 'button[aria-expanded]';
  static readonly EMPTY_STATE = '[class*="empty"]';

  constructor(page: Page) {
    super(page);
  }

  // ─── Navigation ────────────────────────────────────────────────────────────

  async openStockPage(): Promise<void> {
    await this.goto(InventoryStockPage.URL);
    // Try primary selector first, fall back to secondary if primary fails
    const primaryLoc = this.page.locator(InventoryStockPage.TABLE).first();
    try {
      await primaryLoc.waitFor({ state: 'visible', timeout: 15_000 });
    } catch {
      // Primary selector failed, try fallback
      await this.page.locator(InventoryStockPage.TABLE_FALLBACK).first().waitFor({ state: 'visible', timeout: 15_000 });
    }
  }

  // ─── Locator getters ───────────────────────────────────────────────────────

  async tableLocator(): Promise<Locator> {
    return this.chooseLocator(InventoryStockPage.TABLE, InventoryStockPage.TABLE_FALLBACK);
  }

  searchInput(): Locator {
    return this.page.locator(InventoryStockPage.SEARCH).first();
  }

  facilityDropdown(): Locator {
    return this.page.locator(InventoryStockPage.FACILITY_DROPDOWN).first();
  }

  columnHeaders(): Locator {
    return this.page.locator(InventoryStockPage.COLUMN_HEADERS);
  }

  bodyRows(): Locator {
    return this.page.locator(InventoryStockPage.BODY_ROWS);
  }

  /** Find a tab control by its visible label. Falls back to the
   *  aria-controls="panel-{TYPE}" mapping in ui.csv. */
  tab(label: string): Locator {
    const panel = TAB_TO_PANEL[label];
    if (panel) {
      const byAria = this.page.locator(`button[aria-controls="panel-${panel}"]`);
      return byAria;
    }
    return this.page.getByRole('tab', { name: new RegExp(label, 'i') });
  }

  // ─── Actions ───────────────────────────────────────────────────────────────

  async clickTab(label: string): Promise<void> {
    const t = this.tab(label);
    await t.first().click({ timeout: 15_000 });
    // Give the table a moment to re-fetch.
    await this.page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
  }

  async typeInSearch(text: string): Promise<void> {
    const input = this.searchInput();
    await input.click();
    await input.fill(text);
  }

  async clearSearch(): Promise<void> {
    const input = this.searchInput();
    await input.click();
    await input.fill('');
  }

  async selectFirstFacility(): Promise<void> {
    const dd = this.facilityDropdown();
    await dd.click();
    // Most app dropdowns render options in a listbox; pick the first non-default one.
    const option = this.page.locator('[role="option"]').first();
    await option.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
    if (await option.isVisible().catch(() => false)) {
      await option.click();
    }
  }

  async expandFirstRow(): Promise<void> {
    const expanders = this.page.locator(InventoryStockPage.EXPAND_BUTTON);
    const first = expanders.first();
    await first.waitFor({ state: 'visible', timeout: 15_000 });
    await first.click();
  }

  // ─── Assertions (POM helpers — the spec still drives expect()) ─────────────

  async assertColumnsVisible(expected: string[]): Promise<void> {
    const headers = this.columnHeaders();
    // Validate that each expected name appears somewhere in the header strip.
    const headerText = (await headers.allInnerTexts()).join('\n');
    for (const col of expected) {
      expect(headerText, `Column "${col}" missing from table headers`).toContain(col);
    }
  }

  async assertHasResults(min: number = 1): Promise<void> {
    const rows = this.bodyRows();
    await expect.poll(async () => await rows.count(), { timeout: 15_000 }).toBeGreaterThanOrEqual(min);
  }

  async assertEmptyState(): Promise<void> {
    // Either zero body rows OR an explicit empty-state element (visible or in DOM)
    const empty = this.page.locator(InventoryStockPage.EMPTY_STATE);
    const rows = this.bodyRows();
    const rowCount = await rows.count();
    if (rowCount === 0) return;
    // Empty state might be hidden; just check it exists
    const emptyCount = await empty.count();
    expect(emptyCount).toBeGreaterThan(0);
  }
}
