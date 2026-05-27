/**
 * Browser setup and context management
 *
 * Responsibilities:
 * - Launch a Playwright chromium browser (headed or headless)
 * - Create a browser context with standard headers and optional storage state
 * - Provide the shared USER_AGENT string (single source of truth)
 *
 * This module has no knowledge of ui.csv rows, auth flows, or test assertions.
 * It is a thin wrapper over Playwright's browser/context API.
 */

import { chromium, Browser, BrowserContext, Page } from '@playwright/test';
import { BrowserOptions } from '../types/index.js';

/** Shared UA string — one place to update when Chrome version bumps */
export const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36';

/**
 * Launch a chromium browser instance
 */
export async function launchBrowser(headless: boolean = true): Promise<Browser> {
  return chromium.launch({ headless });
}

/**
 * Create a new browser context with standard Keychain headers.
 * If `storageStatePath` is provided and the file exists, the context will
 * use the saved cookies/localStorage from that session file.
 */
export async function createContext(
  browser: Browser,
  options: BrowserOptions,
): Promise<BrowserContext> {
  const contextOptions: Parameters<Browser['newContext']>[0] = {
    userAgent: USER_AGENT,
    extraHTTPHeaders: {
      'x-test-github': options.githubToken,
    },
  };

  if (options.storageStatePath) {
    contextOptions.storageState = options.storageStatePath;
  }

  return browser.newContext(contextOptions);
}

/**
 * Open a new page within the given context and navigate to `url`.
 * Waits for `domcontentloaded` by default; callers can wait for additional
 * load states after this returns.
 */
export async function openPage(
  context: BrowserContext,
  url: string,
  timeout: number = 30_000,
): Promise<Page> {
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout }).catch((err: Error) => {
    // Non-fatal: log and continue — the page may still have loaded enough
    console.warn(`   [browser] Navigation warning: ${err.message.substring(0, 80)}`);
  });
  return page;
}

/**
 * Wait for network idle so lazy-loaded content and API-driven tables have time
 * to finish rendering before selectors are evaluated.
 */
export async function waitForNetworkIdle(page: Page, timeout: number = 30_000): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {
    console.warn('   [browser] Network idle timeout — some requests may still be in-flight');
  });
}
