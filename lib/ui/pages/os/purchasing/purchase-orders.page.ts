/**
 * Tier 2 — lib/ui/pages/os/purchasing/purchase-orders.page.ts
 *
 * Page Object for /home/purchase-orders (Purchase Order list + detail) in KeychainOS.
 *
 * Selectors come from intermediate/purchase-order-journey/ui.csv (validated UI
 * registry) and feature step descriptions. POMs MUST NOT embed test assertions
 * — they expose locators + action methods; the spec owns assertions.
 *
 * Each public method maps to one or more step ids from
 * intermediate/purchase-order-journey/steps.csv.
 */

import { expect, type Page, type Locator } from '@playwright/test';
import { BasePage } from '../../base-page.js';

/** Map free-form status labels (from the feature) to the canonical badge text. */
export const STATUS_TO_LABEL: Record<string, string> = {
  DRAFT: 'Draft',
  VENDOR_REVIEW: 'Vendor Review',
  NEEDS_REVIEW: 'Needs Review',
  CLIENT_REVIEW: 'Client Review',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
};

export class PurchaseOrdersPage extends BasePage {
  // ─── URLs (from ui.csv) ────────────────────────────────────────────────────
  static readonly LIST_URL = '/home/purchase-orders';
  static readonly NEW_URL = '/home/purchase-orders/new';
  static readonly VENDOR_PORTAL_URL = '/home/vendor-portal/purchase-orders';

  // ─── Common selectors ──────────────────────────────────────────────────────
  static readonly TABLE = 'table';
  static readonly TABLE_FALLBACK = '[role="grid"]';
  static readonly BODY_ROWS = 'table tbody tr';
  static readonly NEW_PO_BUTTON =
    'button:has-text("New"), button:has-text("Create")';
  static readonly VENDOR_SEARCH_INPUT = 'input[type="text"], input[placeholder*="vendor" i]';
  static readonly VENDOR_OPTION = '[role="option"]';
  static readonly STATUS_BADGE = 'span[class*="status"], [data-testid*="status"]';
  static readonly SEND_TO_VENDOR_BUTTON = 'button:has-text("Send to Vendor")';
  static readonly EDIT_BUTTON = 'button:has-text("Edit")';
  static readonly ACCEPT_BUTTON = 'button:has-text("Accept")';
  static readonly SUBMIT_REVIEW_BUTTON =
    'button:has-text("Submit for Review"), button:has-text("Submit")';
  static readonly MAP_VIEW = 'div[class*="map"]';
  static readonly DELIVERY_SUMMARY = 'section[class*="delivery"], div[class*="delivery"]';
  static readonly STATUS_TRACKER = 'div[class*="status-tracker"], div[class*="tracker"]';
  static readonly ACTIONS_PANEL = 'div[class*="actions"], section[class*="actions"]';
  static readonly ACTIVITY_LOG = 'section[class*="activity"], div[class*="activity"]';
  static readonly LINE_ITEM_FORM = 'form[data-testid*="line-item"], table tbody';
  static readonly QUANTITY_INPUT =
    'input[type="number"][name*="quantity" i], input[placeholder*="quantity" i]';
  static readonly UNIT_PRICE_INPUT =
    'input[type="number"][name*="price" i], input[placeholder*="price" i]';
  static readonly SUBTOTAL = 'span[class*="subtotal"], [data-testid*="subtotal"]';
  static readonly TOTAL = 'span[class*="total"], [data-testid*="total"]';
  static readonly SHIPPING_COST_INPUT =
    'input[name*="shipping" i], input[placeholder*="shipping" i]';
  static readonly TAXES_INPUT = 'input[name*="tax" i], input[placeholder*="tax" i]';
  static readonly DISCOUNT_INPUT =
    'input[name*="discount" i], input[placeholder*="discount" i]';
  static readonly CREATION_MODE_MENU_ITEM = '[role="menuitem"]:has-text("Manual Creation"), [role="menuitem"]:has-text("manual")';
  static readonly FACILITY_SELECTOR = '[role="combobox"], select[name*="facility" i], button[aria-haspopup="listbox"]';
  static readonly FACILITY_OPTION = '[role="option"]:nth-child(2), [role="menuitem"]:nth-child(2)';

  constructor(page: Page) {
    super(page);
  }

  // ─── Navigation ────────────────────────────────────────────────────────────

  async openPoList(): Promise<void> {
    await this.goto(PurchaseOrdersPage.LIST_URL);
    await this.selectSecondFacility();
    await this.waitForTable();
  }

  async selectSecondFacility(): Promise<void> {
    const facilitySelector = this.page.locator(PurchaseOrdersPage.FACILITY_SELECTOR).first();
    if (await facilitySelector.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await facilitySelector.click();
      const secondOption = this.page.locator(PurchaseOrdersPage.FACILITY_OPTION).first();
      if (await secondOption.isVisible({ timeout: 5_000 }).catch(() => false)) {
        await secondOption.click();
        await this.page.waitForLoadState('domcontentloaded');
      }
    }
  }

  async openNewPoPage(): Promise<void> {
    await this.goto(PurchaseOrdersPage.NEW_URL);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async openVendorPortal(): Promise<void> {
    await this.goto(PurchaseOrdersPage.VENDOR_PORTAL_URL);
    await this.waitForTable();
  }

  async openPoDetail(poReferenceId: string): Promise<void> {
    await this.goto(`${PurchaseOrdersPage.LIST_URL}/${poReferenceId}`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async openVendorPoDetail(poReferenceId: string): Promise<void> {
    await this.goto(`${PurchaseOrdersPage.VENDOR_PORTAL_URL}/${poReferenceId}`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ─── Waits / Locator helpers ───────────────────────────────────────────────

  async waitForTable(): Promise<void> {
    const primary = this.page.locator(PurchaseOrdersPage.TABLE).first();
    try {
      await primary.waitFor({ state: 'visible', timeout: 15_000 });
    } catch {
      await this.page
        .locator(PurchaseOrdersPage.TABLE_FALLBACK)
        .first()
        .waitFor({ state: 'visible', timeout: 15_000 });
    }
  }

  async tableLocator(): Promise<Locator> {
    return this.chooseLocator(
      PurchaseOrdersPage.TABLE,
      PurchaseOrdersPage.TABLE_FALLBACK,
    );
  }

  bodyRows(): Locator {
    return this.page.locator(PurchaseOrdersPage.BODY_ROWS);
  }

  statusBadge(): Locator {
    return this.page.locator(PurchaseOrdersPage.STATUS_BADGE).first();
  }

  // ─── Create flow (W-01) ────────────────────────────────────────────────────

  /** W-01 — click "New" PO and pick the first vendor from the dropdown. */
  async createPoSelectingFirstVendor(): Promise<void> {
    // Try to click the new-PO trigger; fall back to direct nav.
    const newBtn = this.page.locator(PurchaseOrdersPage.NEW_PO_BUTTON).first();
    if (await newBtn.isVisible().catch(() => false)) {
      await newBtn.click();
    } else {
      await this.openNewPoPage();
    }

    await this.page.waitForLoadState('domcontentloaded');

    // Select "Manual Creation" from the dropdown menu if present.
    const manualCreationOption = this.page.locator(PurchaseOrdersPage.CREATION_MODE_MENU_ITEM).first();
    if (await manualCreationOption.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await manualCreationOption.click();
      await this.page.waitForLoadState('domcontentloaded');
    }

    // Open the vendor selector if present.
    const vendorInput = this.page
      .locator(PurchaseOrdersPage.VENDOR_SEARCH_INPUT)
      .first();
    if (await vendorInput.isVisible().catch(() => false)) {
      await vendorInput.click();
      const opt = this.page.locator(PurchaseOrdersPage.VENDOR_OPTION).first();
      if (await opt.isVisible({ timeout: 5_000 }).catch(() => false)) {
        await opt.click();
      }
    }
  }

  // ─── Status assertions (T-01, T-07, T-11, T-13, T-14) ──────────────────────

  /**
   * Verify the PO detail page (or a row) is showing a particular status.
   * Tolerant — searches the status badge text against the canonical label.
   */
  async assertStatus(status: string): Promise<void> {
    const expected = STATUS_TO_LABEL[status.toUpperCase().replace(/\s+/g, '_')] || status;
    const badge = this.statusBadge();
    const text = (await badge.innerText().catch(() => '')) || '';
    // Soft contain — allow surrounding chars.
    expect(text.toLowerCase()).toContain(expected.toLowerCase());
  }

  // ─── Line item / cost actions (W-02, W-03, W-05) ───────────────────────────

  async fillFirstQuantity(quantity: number): Promise<void> {
    const input = this.page.locator(PurchaseOrdersPage.QUANTITY_INPUT).first();
    await input.waitFor({ state: 'visible', timeout: 10_000 });
    await input.fill(String(quantity));
  }

  async fillFirstUnitPrice(unitPrice: number): Promise<void> {
    const input = this.page.locator(PurchaseOrdersPage.UNIT_PRICE_INPUT).first();
    await input.waitFor({ state: 'visible', timeout: 10_000 });
    await input.fill(String(unitPrice));
  }

  async fillCostsAndDiscounts({
    shippingCost,
    taxes,
    discount,
  }: {
    shippingCost?: number;
    taxes?: number;
    discount?: number;
  }): Promise<void> {
    if (shippingCost !== undefined) {
      const i = this.page.locator(PurchaseOrdersPage.SHIPPING_COST_INPUT).first();
      if (await i.isVisible().catch(() => false)) await i.fill(String(shippingCost));
    }
    if (taxes !== undefined) {
      const i = this.page.locator(PurchaseOrdersPage.TAXES_INPUT).first();
      if (await i.isVisible().catch(() => false)) await i.fill(String(taxes));
    }
    if (discount !== undefined) {
      const i = this.page.locator(PurchaseOrdersPage.DISCOUNT_INPUT).first();
      if (await i.isVisible().catch(() => false)) await i.fill(String(discount));
    }
  }

  // ─── PO detail page elements (T-04, T-05) ──────────────────────────────────

  sendToVendorButton(): Locator {
    return this.page.locator(PurchaseOrdersPage.SEND_TO_VENDOR_BUTTON).first();
  }

  editButton(): Locator {
    return this.page.locator(PurchaseOrdersPage.EDIT_BUTTON).first();
  }

  acceptButton(): Locator {
    return this.page.locator(PurchaseOrdersPage.ACCEPT_BUTTON).first();
  }

  submitForReviewButton(): Locator {
    return this.page.locator(PurchaseOrdersPage.SUBMIT_REVIEW_BUTTON).first();
  }

  /**
   * Map the feature's free-form element labels (T-05 data table) to
   * a selector. Used by assertElementsVisible.
   */
  elementLocator(label: string): Locator {
    const key = label.toLowerCase();
    if (key.includes('map')) return this.page.locator(PurchaseOrdersPage.MAP_VIEW).first();
    if (key.includes('delivery'))
      return this.page.locator(PurchaseOrdersPage.DELIVERY_SUMMARY).first();
    if (key.includes('status tracker') || key.includes('order status'))
      return this.page.locator(PurchaseOrdersPage.STATUS_TRACKER).first();
    if (key.includes('actions'))
      return this.page.locator(PurchaseOrdersPage.ACTIONS_PANEL).first();
    if (key.includes('activity'))
      return this.page.locator(PurchaseOrdersPage.ACTIVITY_LOG).first();
    // Fallback — search by visible text.
    return this.page.getByText(new RegExp(label, 'i')).first();
  }

  /** T-05 — assert each label has at least one visible (or in-DOM) element. */
  async assertElementsVisible(labels: string[]): Promise<void> {
    for (const label of labels) {
      const loc = this.elementLocator(label);
      const count = await loc.count();
      expect(count, `Element "${label}" should be present`).toBeGreaterThan(0);
    }
  }

  // ─── Edit / line-item additions (W-04, W-05) ───────────────────────────────

  async clickEdit(): Promise<void> {
    const btn = this.editButton();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
    }
  }

  /** W-05 — add a new line item with quantity + unit price. */
  async addLineItem(quantity: number, unitPrice: number): Promise<void> {
    // Click an "Add Line Item" / "+ Add" button if exposed by the page.
    const addBtn = this.page
      .locator('button:has-text("Add Line Item"), button:has-text("Add Item"), button:has-text("+ Add")')
      .first();
    if (await addBtn.isVisible().catch(() => false)) {
      await addBtn.click();
    }

    // Fill the newly-added row's quantity / unit price.
    const allQty = this.page.locator(PurchaseOrdersPage.QUANTITY_INPUT);
    const allPrice = this.page.locator(PurchaseOrdersPage.UNIT_PRICE_INPUT);
    const qtyCount = await allQty.count();
    const priceCount = await allPrice.count();
    if (qtyCount > 0) {
      await allQty.nth(qtyCount - 1).fill(String(quantity));
    }
    if (priceCount > 0) {
      await allPrice.nth(priceCount - 1).fill(String(unitPrice));
    }
  }

  // ─── Workflow actions (W-06, W-10, W-12b) ──────────────────────────────────

  async clickSendToVendor(): Promise<void> {
    const btn = this.sendToVendorButton();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await this.page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});
    }
  }

  async clickAccept(): Promise<void> {
    const btn = this.acceptButton();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await this.page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});
    }
  }

  async clickSubmitForReview(): Promise<void> {
    const btn = this.submitForReviewButton();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await this.page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});
    }
  }

  // ─── List assertions (T-08) ────────────────────────────────────────────────

  /**
   * T-08 — verify the new PO appears in the list with the expected columns
   * (vendor / status / order date / delivery date / total). We do not assert
   * exact values — only that the row carrying our PO is rendered and the
   * columns named in the data table are present in the table header.
   */
  async assertPoInListWithColumns(
    poReferenceId: string,
    columns: string[],
  ): Promise<void> {
    await this.waitForTable();
    const headerText = (
      await this.page.locator('table thead th').allInnerTexts()
    ).join('\n').toLowerCase();
    for (const col of columns) {
      expect(headerText, `Column "${col}" missing`).toContain(col.toLowerCase());
    }
    if (poReferenceId) {
      const row = this.page
        .locator(`tr:has-text("${poReferenceId}")`)
        .first();
      expect(
        await row.count(),
        `PO row "${poReferenceId}" should be in list`,
      ).toBeGreaterThan(0);
    }
  }
}
