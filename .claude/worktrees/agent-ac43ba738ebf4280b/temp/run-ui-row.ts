#!/usr/bin/env npx tsx
/* Execute a row from intermediate/1/ui.csv and report element counts */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get row number from args (default 1)
const rowNumber = parseInt(process.argv[2] || '1', 10);

if (rowNumber < 1) {
  console.error('❌ Row number must be >= 1');
  process.exit(1);
}

function loadEnv() {
  const testEnv = (process.env.TEST_ENV || process.env.NODE_ENV || 'stag').toLowerCase();
  // Try to load from current directory first, then parent directory
  const possibleEnvPaths = [
    path.join(__dirname, `.env.${testEnv}`),
    path.join(__dirname, '..', `.env.${testEnv}`),
  ];

  let envFile = '';
  let loaded = false;

  for (const p of possibleEnvPaths) {
    if (fs.existsSync(p)) {
      envFile = p;
      break;
    }
  }

  if (envFile && fs.existsSync(envFile)) {
    const lines = fs.readFileSync(envFile, 'utf-8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!(key in process.env)) process.env[key] = val;
    }
    console.log(`✅ Loaded env from ${envFile}`);
    loaded = true;
  }
  
  // Set UI_BASE_URL from KEYCHAIN_OS_BASE_URL first (for UI), then fall back to ERP_BASE_URL
  if (!process.env.UI_BASE_URL && !process.env.UI_URL) {
    if (process.env.KEYCHAIN_OS_BASE_URL) {
      process.env.UI_BASE_URL = process.env.KEYCHAIN_OS_BASE_URL;
    } else if (process.env.ERP_BASE_URL) {
      process.env.UI_BASE_URL = process.env.ERP_BASE_URL;
    }
  }
  
  if (!loaded) {
    console.warn(`⚠️  No .env.${testEnv} found. Using defaults.`);
  }
}

// Simple CSV parser copied from existing helper
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function parseCSV(content: string): Record<string, string>[] {
  const lines = content.split('\n').filter((l) => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const records: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const record: Record<string, string> = {};

    headers.forEach((header, index) => {
      record[header.trim()] = (values[index] || '').trim();
    });

    records.push(record);
  }

  return records;
}

function readUiRow(rowNum: number) {
  // Try multiple paths to find the CSV
  const possiblePaths = [
    path.join(__dirname, 'intermediate/1/ui.csv'),
    path.join(__dirname, '..', 'e2e2/intermediate/1/ui.csv'),
    path.join(process.cwd(), 'e2e2/intermediate/1/ui.csv'),
    path.join(process.cwd(), 'intermediate/1/ui.csv'),
  ];
  
  let csvPath = '';
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      csvPath = p;
      break;
    }
  }
  
  if (!csvPath) {
    console.error(`❌ CSV not found. Searched in: ${possiblePaths.join(', ')}`);
    return null;
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const records = parseCSV(csvContent);
  if (rowNum > records.length) {
    console.error(`❌ Row ${rowNum} does not exist. CSV has ${records.length} rows`);
    return null;
  }

  return records[rowNum - 1];
}

async function ensureSessionIfNeeded(loginRequired: string | undefined) {
  const lr = (loginRequired || '').toLowerCase();
  if (lr !== 'yes' && lr !== 'true') return null;

  // Derive session file name consistent with e2e2/auth/auth-ui.ts
  const userEmail = process.env.TEST_USER_EMAIL || 'uat-test-os@keychain.com';
  const slug = userEmail.split('@')[0].toLowerCase().replace(/\s+/g, '-');
  const sessionPath = path.join(process.cwd(), `session-${slug}.json`);

  // Check if session exists and is not too old (max 5 minutes for fresh auth)
  if (fs.existsSync(sessionPath)) {
    const stats = fs.statSync(sessionPath);
    const ageMinutes = (Date.now() - stats.mtimeMs) / (1000 * 60);

    if (ageMinutes < 5) {
      console.log(`✅ Found fresh session: ${sessionPath} (${Math.round(ageMinutes)} min old)`);
      return sessionPath;
    } else {
      console.log(`⚠️  Session stale (${Math.round(ageMinutes)} minutes old). Regenerating fresh auth...`);
      fs.unlinkSync(sessionPath);
    }
  }

  console.log('🔐 Login required but no session found. Launching auth script to generate session...');
  const res = spawnSync('npx', ['tsx', 'auth/auth-ui.ts'], {
    cwd: path.join(__dirname),
    stdio: 'inherit',
    env: process.env,
  });

  if (res.status !== 0) {
    console.error('❌ Auth script failed or was cancelled');
    return null;
  }

  if (fs.existsSync(sessionPath)) {
    console.log(`✅ Session created: ${sessionPath}`);
    return sessionPath;
  }

  console.warn('⚠️  Auth script finished but session file not found');
  return null;
}

// Detect feature type from CSV row description or URL
function getFeatureType(row: Record<string, string>): string {
  const desc = (row['Description'] || '').toLowerCase();
  const url = (row['Proposed_URL'] || row['URL'] || '').toLowerCase();

  // Check more specific patterns first to avoid false matches
  // Check for logs BEFORE adjustment (logs may mention adjustment in context)
  if (desc.includes('log') && desc.includes('transaction')) return 'Inventory Logs';
  if (desc.includes('view intake')) return 'Inventory Logs';

  if (desc.includes('login')) return 'Login Form';
  if (desc.includes('stock')) return 'Stock List';
  if (desc.includes('order') && desc.includes('intake')) return 'Order Intake';
  if (desc.includes('bulk') && desc.includes('intake')) return 'Bulk Intake';
  if (desc.includes('manual') && desc.includes('intake')) return 'Manual Intake';
  if (desc.includes('adjustment')) return 'Lot Adjustment';
  if (desc.includes('log')) return 'Inventory Logs';
  if (desc.includes('outtake') && !desc.includes('item') && !desc.includes('work')) return 'Outtake Form';
  if (desc.includes('item search') || desc.includes('item selection')) return 'Item Selection';
  if (desc.includes('facilit')) return 'Facility Selection';
  if (desc.includes('work order') || (desc.includes('work') && desc.includes('order'))) return 'Work Order Selection';
  if (desc.includes('lot') && desc.includes('data retrieval')) return 'Lot Display';
  if (desc.includes('lot') && desc.includes('adjustment')) return 'Lot Adjustment';

  return 'Unknown';
}

// Map features to their triggers (how to open them)
const featureTriggers: Record<string, { buttons: string[]; submenu?: string }> = {
  'Login Form': { buttons: [] }, // No click needed, just navigate
  'Stock List': { buttons: [] }, // No click needed, just navigate
  'Order Intake': { buttons: ['button:has-text("Update Inventory")'], submenu: 'Order Intake' },
  'Bulk Intake': { buttons: ['button:has-text("Update Inventory")'], submenu: 'Bulk Intake' },
  'Manual Intake': { buttons: ['button:has-text("Update Inventory")'], submenu: 'Manual Intake' },
  'Outtake Form': { buttons: ['button:has-text("Actions")'], submenu: 'Outtake' },
  'Inventory Logs': { buttons: ['button:has-text("Actions")'], submenu: 'View intake' },
  'Lot Adjustment': { buttons: [] }, // Requires item/lot row interaction
  'Item Selection': { buttons: [] }, // Search field visible on page
  'Facility Selection': { buttons: [] }, // Dropdown visible on page
  'Lot Display': { buttons: [] }, // Expandable rows
  'Work Order Selection': { buttons: [] }, // In outtake form
};

async function navigateAndInteract(page: any, featureType: string): Promise<boolean> {
  try {
    const trigger = featureTriggers[featureType];

    if (!trigger || trigger.buttons.length === 0) {
      console.log(`   ℹ️  No click interaction needed for "${featureType}"`);
      return true;
    }

    // Click the trigger button
    const buttonSelector = trigger.buttons[0];
    console.log(`   → Clicking button: ${buttonSelector}...`);

    const button = page.locator(buttonSelector);
    const count = await button.count();

    if (count === 0) {
      console.log(`   ⚠️  Button not found: ${buttonSelector}`);
      return false;
    }

    await button.first().click();
    await page.waitForTimeout(30000);

    // Check for menu
    let menuFound = false;
    const menuItems = await page.locator('[role="menuitem"], [role="menu"] button, button[role="option"]').all();
    console.log(`   → Menu appeared with ${menuItems.length} items`);

    // If there's a submenu option, click it
    if (trigger.submenu && menuItems.length > 0) {
      console.log(`   → Looking for submenu: "${trigger.submenu}"`);

      for (const item of menuItems) {
        const text = await item.textContent();
        if (text && text.toLowerCase().includes(trigger.submenu.toLowerCase())) {
          console.log(`   → Found: "${text.trim()}". Clicking...`);
          await item.click();
          await page.waitForTimeout(30000); // Wait longer for modal/form to render
          menuFound = true;
          break;
        }
      }

      if (!menuFound) {
        console.log(`   ⚠️  Submenu item not found: "${trigger.submenu}"`);
      }
    }

    // Check for dialog
    const dialogCount = await page.locator('[role="dialog"]').count();
    console.log(`   → Dialog appeared: ${dialogCount > 0 ? '✅' : '❌'}`);

    return true;
  } catch (e: any) {
    console.log(`   ⚠️  Interaction error: ${e.message?.substring(0, 60)}`);
    return false;
  }
}

async function main() {
  const timestamp = new Date().toISOString();
  console.log('\n📡 Enhanced UI Row Script');
  console.log('════════════════════════════════════════════════════════════════');
  console.log(`Row: ${rowNumber}`);
  console.log(`ENV: ${process.env.TEST_ENV || 'stag'}`);
  console.log(`Time: ${timestamp}`);

  loadEnv();

  // Allow overriding how Playwright waits for navigation via env var
  const pageWait = (process.env.PAGE_WAIT || process.env.WAIT_FOR_PAGE || 'domcontentloaded') as any;
  const pageTimeout = parseInt(process.env.PAGE_TIMEOUT || '30000', 10);

  const X_TEST_GITHUB_TOKEN = process.env.X_TEST_GITHUB_TOKEN || 'p3LpDwgKkZCK4WecKr9qgHTuJQkvEtQa';

  const row = readUiRow(rowNumber);
  if (!row) process.exit(1);

  const rawUrl = row.URL || row['URL'] || '';
  if (!rawUrl) {
    console.error('❌ No URL found in CSV row');
    process.exit(1);
  }

  // Use Proposed_URL if available, otherwise fall back to original URL
  const proposedUrl = row['Proposed_URL'] || rawUrl;
  const proposedSelector = row['Proposed_Selector'] || row['Selector (Primary)'] || '';
  const confidenceStr = row['Confidence_%'] || '0';
  const confidence = parseInt(confidenceStr);

  if (!proposedSelector) {
    console.error('❌ No selector available in CSV row');
    process.exit(1);
  }

  const baseUrl = process.env.UI_BASE_URL || process.env.UI_URL || process.env.BASE_URL || 'http://localhost:3000';
  const url = proposedUrl.match(/^https?:\/\//) ? proposedUrl : `${baseUrl.replace(/\/$/, '')}${proposedUrl.startsWith('/') ? '' : '/'}${proposedUrl}`;

  const sessionPath = await ensureSessionIfNeeded(row['Login Required'] || row['Login Required']);

  const browser = await chromium.launch({ headless: false });
  try {
    const contextOptions: any = {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
      extraHTTPHeaders: {
        'x-test-github': X_TEST_GITHUB_TOKEN,
      },
    };
    if (sessionPath && fs.existsSync(sessionPath)) contextOptions.storageState = sessionPath;
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();

    console.log(`\n🌐 NAVIGATION & INTERACTION`);
    console.log(`════════════════════════════════════════════════════════════════`);
    console.log(`   URL: ${url}`);

    console.log(`   → Navigating with waitUntil='${pageWait}', timeout=${pageTimeout}ms`);
    await page.goto(url, { waitUntil: pageWait, timeout: pageTimeout }).catch((e: any) => {
      console.warn(`   ⚠️  Navigation warning: ${e.message?.substring(0, 60)}`);
    });

    const finalUrl = page.url();
    const httpStatus = page.context();
    console.log(`   Final URL: ${finalUrl}`);
    
    // Wait for all network activity to complete (ensures sidebar, lazy content loads)
    console.log(`   ⏳ Waiting for network idle...`);
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {
      console.warn(`   ⚠️  Network idle timeout - may have hanging requests`);
    });
    console.log(`   ✅ Network idle complete`);
    await page.waitForTimeout(1000);

    // Check if this feature needs interaction - button clicks
    const featureType = getFeatureType(row);
    const needsInteraction = featureTriggers[featureType]?.buttons.length > 0;

    if (proposedUrl === '/home/inventory' && needsInteraction) {
      console.log(`\n🎯 FEATURE INTERACTION`);
      console.log(`════════════════════════════════════════════════════════════════`);
      console.log(`   Feature: ${featureType}`);

      const interactionSuccess = await navigateAndInteract(page, featureType);

      if (!interactionSuccess) {
        console.log(`   ⚠️  Interaction may have failed. Proceeding with element search...`);
      }
    }

    // Wait for content to fully load and render
    await page.waitForTimeout(30000);

    // Pre-check: see if we're looking for tables/forms
    if (proposedSelector.includes('table') || proposedSelector.includes('form')) {
      const basicTable = await page.locator('table').count();
      const basicForm = await page.locator('form').count();
      console.log(`   └─ Basic checks: tables=${basicTable}, forms=${basicForm}`);
    }


    // Count elements matching the selector
    let count = 0;
    let error = '';
    let selectorUsed = proposedSelector;

    // Try proposed selector
    try {
      count = await page.locator(proposedSelector).count();
    } catch (e: any) {
      error = e.message?.substring(0, 60) || 'Unknown error';
      console.log(`   ⚠️  Error with proposed selector: ${error}`);

      // Try simplified versions for common patterns
      if (proposedSelector.includes('table tbody')) {
        console.log(`   🔄 Trying fallback: 'table'...`);
        try {
          count = await page.locator('table').count();
          selectorUsed = 'table [FALLBACK]';
        } catch (e2: any) {
          count = -1;
        }
      } else if (proposedSelector.includes('[role="dialog"]')) {
        console.log(`   🔄 Trying fallback: '[role="dialog"], [class*="modal"]'...`);
        try {
          count = await page.locator('[role="dialog"], [class*="modal"]').count();
          selectorUsed = '[role="dialog"], [class*="modal"] [FALLBACK]';
        } catch (e2: any) {
          count = -1;
        }
      }
    }

    console.log(`\n📊 ELEMENT DISCOVERY`);
    console.log(`════════════════════════════════════════════════════════════════`);
    console.log(`   Selector: ${selectorUsed.substring(0, 100)}${selectorUsed.length > 100 ? '...' : ''}`);
    console.log(`   Elements found: ${count === -1 ? '❌ ERROR' : count}`);
    console.log(`   Confidence: ${confidence}%`);

    // Status indicator
    const status = count > 0 ? '✅ PASS' : count === 0 ? '⚠️  NO ELEMENTS' : '❌ ERROR';
    console.log(`\n   Status: ${status}`);

    if (count === 0 && proposedUrl === '/home/inventory') {
      console.log(`   💡 Hint: Element may not be visible until interaction complete`);
    }

    console.log(`\n════════════════════════════════════════════════════════════════`);

    await context.close();
    await browser.close();

    process.exit(count > 0 ? 0 : 1);
  } catch (err) {
    console.error('❌ Error during Playwright run:', err);
    try { await browser.close(); } catch {}
    process.exit(1);
  }
}

main();
