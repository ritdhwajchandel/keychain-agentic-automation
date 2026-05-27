#!/usr/bin/env npx tsx
/**
 * UI Row Executor - reads from intermediate/ui.csv and executes UI tests via Playwright
 *
 * Usage:
 *   npx tsx src/execute-ui-row.ts <feature>             - execute all rows from intermediate/<feature>
 *   npx tsx src/execute-ui-row.ts <feature> 1           - execute row 1 from intermediate/<feature>
 *   npx tsx src/execute-ui-row.ts <feature> 1 2 3       - execute rows 1, 2, 3 from intermediate/<feature>
 *
 * Authentication:
 *   When a row has Login_Required="true", the executor ensures a fresh session
 *   exists via the magic-link auth flow before launching the test browser.
 *   Sessions are reused if they are less than 5 minutes old.
 */

import fs from 'fs';
import { loadEnv } from '../core/utils/env-loader.js';
import { readCSVFile, getCSVRow, getCSVRowCount } from '../core/utils/csv-parser.js';
import { loadConfig } from '../core/config/index.js';
import { ensureSession } from '../core/auth/magic-link-auth.js';
import { launchBrowser, createContext, openPage, waitForNetworkIdle } from '../core/ui/browser.js';
import { CsvRow, UiRow, UiRowResult, MagicLinkAuthConfig } from '../core/types/index.js';

// ─── Logging ─────────────────────────────────────────────────────────────────

function log(emoji: string, message: string): void {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  console.log(`[${timestamp}] ${emoji}  ${message}`);
}

// ─── CSV mapping ──────────────────────────────────────────────────────────────

/**
 * Map a raw CsvRow (string dict) to a typed UiRow.
 * Falls back gracefully when optional columns are missing.
 */
function mapToUiRow(row: CsvRow): UiRow {
  return {
    URL: row['URL'] || '',
    Scenarios: row['Scenarios'] || '',
    Primary_Selector: row['Primary_Selector'] || '',
    Secondary_Selector: row['Secondary_Selector'] || '',
    Fixture_Setup: row['Fixture_Setup'] || '',
    Fixture_Description: row['Fixture_Description'] || '',
    Action: row['Action'] || 'navigate',
    Parameters_Required: row['Parameters_Required'] || '',
    Parameters_Optional: row['Parameters_Optional'] || '',
    Login_Required: row['Login_Required'] || 'false',
    Validation_Checkpoint: row['Validation_Checkpoint'] || '',
    Confidence_Percent: row['Confidence_%'] || row['Confidence_Percent'] || '0',
  };
}

// ─── URL builder ──────────────────────────────────────────────────────────────

/**
 * Combine base URL with a relative path from the CSV.
 * If the CSV value is already an absolute URL, it is returned unchanged.
 */
function buildFullUrl(baseUrl: string, relativePath: string): string {
  if (/^https?:\/\//i.test(relativePath)) {
    return relativePath;
  }
  const base = baseUrl.replace(/\/+$/, '');
  const path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  return `${base}${path}`;
}

// ─── Selector helpers ─────────────────────────────────────────────────────────

/**
 * Attempt to count elements using a selector, with an automatic fallback to
 * common simplified alternatives for known complex patterns.
 *
 * Returns `{ count, selectorUsed }`.
 */
async function countElements(
  page: import('@playwright/test').Page,
  primary: string,
  secondary: string,
): Promise<{ count: number; selectorUsed: string }> {
  // 1. Try primary selector
  try {
    const count = await page.locator(primary).count();
    return { count, selectorUsed: primary };
  } catch {
    log('⚠️ ', `Primary selector error: ${primary.substring(0, 60)}`);
  }

  // 2. Try secondary selector if provided
  if (secondary) {
    try {
      const count = await page.locator(secondary).count();
      return { count, selectorUsed: `${secondary} [secondary]` };
    } catch {
      log('⚠️ ', `Secondary selector error: ${secondary.substring(0, 60)}`);
    }
  }

  // 3. Built-in fallbacks for common patterns
  const fallbacks: Array<{ test: (s: string) => boolean; fallback: string }> = [
    { test: (s) => s.includes('table tbody') || s.includes('table tr'), fallback: 'table' },
    { test: (s) => s.includes('[role="dialog"]'), fallback: '[role="dialog"], [class*="modal"]' },
    { test: (s) => s.includes('[role="tab"]'), fallback: '[role="tab"]' },
    { test: (s) => s.includes('input'), fallback: 'input' },
  ];

  for (const { test, fallback } of fallbacks) {
    if (test(primary)) {
      try {
        const count = await page.locator(fallback).count();
        return { count, selectorUsed: `${fallback} [builtin-fallback]` };
      } catch {
        // Continue to next fallback
      }
    }
  }

  return { count: -1, selectorUsed: primary };
}

// ─── Interaction helpers ──────────────────────────────────────────────────────

/**
 * Feature type detection — derives a semantic label from the CSV row
 * to decide whether button-click interactions are needed before counting elements.
 */
function detectFeatureType(row: UiRow): string {
  const desc = row.Fixture_Description.toLowerCase();
  const url = row.URL.toLowerCase();
  const action = row.Action.toLowerCase();

  if (action === 'fill' || action === 'select') return 'form-field';
  if (action === 'click') return 'clickable';
  if (action === 'validate') return 'validation';

  if (desc.includes('log') && desc.includes('transaction')) return 'inventory-logs';
  if (desc.includes('stock')) return 'stock-list';
  if (desc.includes('order') && desc.includes('intake')) return 'order-intake';
  if (desc.includes('bulk') && desc.includes('intake')) return 'bulk-intake';
  if (desc.includes('manual') && desc.includes('intake')) return 'manual-intake';
  if (url.includes('/inventory')) return 'inventory';

  return 'navigate';
}

/**
 * Button-click triggers needed to expose certain features (e.g. dropdowns, modals).
 * Map: feature-type → { trigger button selector, optional submenu text }
 *
 * Extend this map as new feature types are discovered.
 */
const FEATURE_TRIGGERS: Record<string, { button: string; submenu?: string }> = {
  'order-intake': { button: 'button:has-text("Update Inventory")', submenu: 'Order Intake' },
  'bulk-intake': { button: 'button:has-text("Update Inventory")', submenu: 'Bulk Intake' },
  'manual-intake': { button: 'button:has-text("Update Inventory")', submenu: 'Manual Intake' },
  'inventory-logs': { button: 'button:has-text("Actions")', submenu: 'View intake' },
};

/**
 * Perform button/menu interactions if the feature type requires it.
 * Returns true on success (or when no interaction is needed).
 */
async function performInteraction(
  page: import('@playwright/test').Page,
  featureType: string,
): Promise<boolean> {
  const trigger = FEATURE_TRIGGERS[featureType];
  if (!trigger) {
    return true; // No interaction needed
  }

  log('🎯', `Triggering interaction for feature: ${featureType}`);

  const button = page.locator(trigger.button);
  const buttonCount = await button.count();

  if (buttonCount === 0) {
    log('⚠️ ', `Trigger button not found: ${trigger.button}`);
    return false;
  }

  await button.first().click();
  await page.waitForTimeout(2_000);

  if (trigger.submenu) {
    const menuItems = page.locator('[role="menuitem"], [role="menu"] button, button[role="option"]');
    const all = await menuItems.all();

    for (const item of all) {
      const text = await item.textContent();
      if (text && text.toLowerCase().includes(trigger.submenu.toLowerCase())) {
        await item.click();
        await page.waitForTimeout(2_000);
        break;
      }
    }
  }

  return true;
}

// ─── Row executor ─────────────────────────────────────────────────────────────

/**
 * Execute a single UI row:
 * 1. Resolve authentication if needed
 * 2. Launch browser, navigate to full URL
 * 3. Optionally trigger interactions (button clicks, menus)
 * 4. Count elements using primary (then secondary/fallback) selector
 * 5. Return a structured result
 */
async function executeUiRow(
  rowNum: number,
  rows: CsvRow[],
  config: ReturnType<typeof loadConfig>,
): Promise<UiRowResult> {
  const rawRow = getCSVRow(rows, rowNum);

  if (!rawRow) {
    log('❌', `Row ${rowNum} not found (total rows: ${getCSVRowCount(rows)})`);
    return {
      rowNumber: rowNum,
      success: false,
      elementCount: -1,
      selectorUsed: '',
      error: `Row ${rowNum} not found`,
      url: '',
    };
  }

  const row = mapToUiRow(rawRow);

  if (!row.URL) {
    return {
      rowNumber: rowNum,
      success: false,
      elementCount: -1,
      selectorUsed: '',
      error: 'No URL in CSV row',
      url: '',
    };
  }

  if (!row.Primary_Selector) {
    return {
      rowNumber: rowNum,
      success: false,
      elementCount: -1,
      selectorUsed: '',
      error: 'No Primary_Selector in CSV row',
      url: row.URL,
    };
  }

  const fullUrl = buildFullUrl(config.ui.baseUrl, row.URL);
  const loginRequired = row.Login_Required.toLowerCase() === 'true';

  console.log('\n' + '='.repeat(70));
  log('🌐', `Row ${rowNum}: ${row.Action.toUpperCase()} ${fullUrl}`);
  log('🎯', `Selector: ${row.Primary_Selector.substring(0, 80)}`);
  log('📋', `Scenario: ${row.Scenarios} | Action: ${row.Action} | Auth: ${loginRequired}`);

  // ── Auth ──────────────────────────────────────────────────────────────────
  let sessionPath: string | undefined;

  if (loginRequired) {
    log('🔐', 'Login required — ensuring session...');
    const authConfig: MagicLinkAuthConfig = {
      adminBaseUrl: config.ui.adminBaseUrl,
      adminUserId: config.ui.adminUserId,
      testUserEmail: config.ui.testUserEmail,
      githubToken: config.ui.githubToken,
      loginHost: config.ui.loginHost,
      testEnv: config.ui.testEnv,
    };
    try {
      sessionPath = await ensureSession(authConfig, config.ui.headless);
      log('✅', `Session ready: ${sessionPath}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log('❌', `Auth failed: ${msg}`);
      return {
        rowNumber: rowNum,
        success: false,
        elementCount: -1,
        selectorUsed: '',
        error: `Auth failed: ${msg}`,
        url: fullUrl,
      };
    }
  }

  // ── Browser ───────────────────────────────────────────────────────────────
  const browser = await launchBrowser(config.ui.headless);

  try {
    const context = await createContext(browser, {
      headless: config.ui.headless,
      githubToken: config.ui.githubToken,
      storageStatePath: sessionPath && fs.existsSync(sessionPath) ? sessionPath : undefined,
    });

    const page = await openPage(context, fullUrl);

    log('⏳', 'Waiting for network idle...');
    await waitForNetworkIdle(page);

    const finalUrl = page.url();
    log('✅', `Loaded: ${finalUrl}`);

    // ── Interaction ───────────────────────────────────────────────────────
    const featureType = detectFeatureType(row);
    await performInteraction(page, featureType);

    // Brief stabilisation pause after any interaction
    await page.waitForTimeout(500);

    // ── Element counting ──────────────────────────────────────────────────
    const { count, selectorUsed } = await countElements(
      page,
      row.Primary_Selector,
      row.Secondary_Selector,
    );

    const confidence = parseInt(row.Confidence_Percent, 10) || 0;
    const status = count > 0 ? '✅ PASS' : count === 0 ? '⚠️  NO ELEMENTS' : '❌ ERROR';

    console.log(`\n   Elements found : ${count === -1 ? 'ERROR' : count}`);
    console.log(`   Selector used  : ${selectorUsed.substring(0, 100)}`);
    console.log(`   Confidence     : ${confidence}%`);
    console.log(`   Status         : ${status}`);
    if (row.Validation_Checkpoint) {
      console.log(`   Checkpoint     : ${row.Validation_Checkpoint}`);
    }

    await context.close();

    const success = count > 0;
    if (success) {
      log('✅', `Row ${rowNum} passed (${count} element(s) found)`);
    } else {
      log(count === 0 ? '⚠️ ' : '❌', `Row ${rowNum} ${count === 0 ? 'found no elements' : 'errored'}`);
    }

    return {
      rowNumber: rowNum,
      success,
      elementCount: count,
      selectorUsed,
      url: fullUrl,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log('❌', `Row ${rowNum} browser error: ${msg}`);
    return {
      rowNumber: rowNum,
      success: false,
      elementCount: -1,
      selectorUsed: '',
      error: msg,
      url: fullUrl,
    };
  } finally {
    await browser.close();
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('');
  log('🚀', 'UI Row Executor');
  console.log('='.repeat(70));

  // Load environment and configuration
  loadEnv();
  log('✅', 'Environment loaded from .env.uat');

  const config = loadConfig();
  log('✅', 'Configuration loaded');
  log('🌐', `UI Base URL: ${config.ui.baseUrl}`);
  log('🔧', `Test Env: ${config.ui.testEnv} | Headless: ${config.ui.headless}`);

  if (!config.ui.baseUrl) {
    log('❌', 'KEYCHAIN_OS_UI_BASE_URL / KEYCHAIN_OS_BASE_URL is not set in .env.uat');
    process.exit(1);
  }

  // Parse CLI args
  const args = process.argv.slice(2);

  if (args.length === 0) {
    log('❌', 'Feature name required. Usage: npx tsx src/execute-ui-row.ts <feature> [row] [row2...]');
    process.exit(1);
  }

  const featureName = args[0];
  const rowArgs = args.slice(1);
  let rowsToExecute: number[] = [];

  if (rowArgs.length === 0) {
    log('📋', `No rows specified — executing all rows for feature ${featureName}`);
  } else {
    rowsToExecute = rowArgs
      .map((a) => parseInt(a, 10))
      .filter((n) => !isNaN(n) && n > 0);

    if (rowsToExecute.length === 0) {
      log('❌', 'Invalid row numbers provided');
      process.exit(1);
    }

    log('📋', `Executing rows: ${rowsToExecute.join(', ')} for feature ${featureName}`);
  }

  const csvFolder = `intermediate/${featureName}`;

  // Read CSV
  let rows: CsvRow[];
  try {
    rows = readCSVFile('ui.csv', csvFolder);
    log('📖', `Loaded ${csvFolder}/ui.csv (${rows.length} rows)`);
  } catch (err) {
    log('❌', `Failed to load CSV from ${csvFolder}: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  if (rowsToExecute.length === 0) {
    rowsToExecute = Array.from({ length: rows.length }, (_, i) => i + 1);
  }

  // Execute rows sequentially (browser sessions may be shared)
  const results: UiRowResult[] = [];

  for (const rowNum of rowsToExecute) {
    const result = await executeUiRow(rowNum, rows, config);
    results.push(result);
  }

  // Summary
  console.log('\n' + '='.repeat(70));
  log('📊', 'Summary');

  const successful = results.filter((r) => r.success).length;
  const total = results.length;
  const summaryEmoji = successful === total ? '✅' : '⚠️ ';
  log(summaryEmoji, `${successful}/${total} rows passed`);

  if (successful < total) {
    const failed = results.filter((r) => !r.success);
    for (const f of failed) {
      const detail = f.error ? ` — ${f.error}` : ` — ${f.elementCount === 0 ? 'no elements found' : 'element count error'}`;
      console.log(`   Row ${f.rowNumber}: ❌${detail}`);
    }
  }

  console.log('');
  process.exit(successful === total ? 0 : 1);
}

// Entry point
main().catch((err) => {
  log('❌', `Unexpected error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
