import { loadEnv } from './core/utils/env-loader.js';
import { loadConfig } from './core/config/index.js';
import { ensureSession } from './core/auth/magic-link-auth.js';
import { launchBrowser, createContext, openPage, waitForNetworkIdle } from './core/ui/browser.js';

async function inspectPage() {
  loadEnv();
  const config = loadConfig();

  const baseUrl = config.ui.baseUrl;
  const url = `${baseUrl}/home/purchase-orders`;

  // Ensure session
  const sessionFile = await ensureSession(config.auth as any);

  // Launch browser
  const { browser } = await launchBrowser(false);
  const context = await createContext(browser, sessionFile);
  const page = await openPage(context, url);

  // Wait for page to load
  await waitForNetworkIdle(page);

  // Get page HTML
  const html = await page.content();

  // Get all interactive elements
  const buttons = await page.locator('button').all();
  const inputs = await page.locator('input').all();
  const tables = await page.locator('table').all();
  const divs = await page.locator('[role]').all();

  console.log('=== PAGE INSPECTION ===');
  console.log(`URL: ${url}`);
  console.log(`\n=== BUTTONS (${buttons.length}) ===`);
  for (const btn of buttons.slice(0, 10)) {
    const text = await btn.textContent();
    const testid = await btn.getAttribute('data-testid');
    const arialabel = await btn.getAttribute('aria-label');
    console.log(`  - text: ${text?.trim()}, testid: ${testid}, aria-label: ${arialabel}`);
  }

  console.log(`\n=== INPUTS (${inputs.length}) ===`);
  for (const input of inputs.slice(0, 10)) {
    const placeholder = await input.getAttribute('placeholder');
    const type = await input.getAttribute('type');
    const testid = await input.getAttribute('data-testid');
    console.log(`  - placeholder: ${placeholder}, type: ${type}, testid: ${testid}`);
  }

  console.log(`\n=== TABLES (${tables.length}) ===`);
  for (const table of tables.slice(0, 5)) {
    const arialabel = await table.getAttribute('aria-label');
    const testid = await table.getAttribute('data-testid');
    console.log(`  - aria-label: ${arialabel}, testid: ${testid}`);
  }

  // Save HTML to file
  require('fs').writeFileSync('intermediate/purchase-order-journey/logs/page-inspection.html', html);
  console.log('\n✅ Full HTML saved to page-inspection.html');

  await browser.close();
}

inspectPage().catch(console.error);
