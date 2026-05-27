/**
 * Tier 2 — lib/ui/fixtures/auth-fixture.ts
 *
 * Playwright fixture that ensures an authenticated browser context.
 *
 * Per architecture.md §4 the fixture lives in core/fixtures/, but until the
 * core/ tree is finalised we keep it in lib/ui/fixtures. It is product-aware
 * (KeychainOS magic-link auth) so it could arguably stay in lib/ even after
 * the migration.
 *
 * Reuses core helpers:
 *  - src/auth/magic-link-auth.ts (ensureSession)
 *  - src/config/index.ts         (loadConfig)
 */

import { test as base, type Page } from '@playwright/test';
import { ensureSession } from '@core/auth/magic-link-auth.js';
import { loadConfig, type Config } from '@core/config/index.js';
import { unlinkSync, existsSync } from 'fs';

export interface AuthFixtures {
  config: Config;
  authenticatedPage: Page;
}

export const test = base.extend<AuthFixtures>({
  config: async ({}, use) => {
    await use(loadConfig());
  },

  authenticatedPage: async ({ browser, config }, use) => {
    // Delete any cached session files to force fresh generation
    const cwd = process.cwd();
    const sessionFiles = [
      `${cwd}/session-uat-test-os.json`,
      `${cwd}/session-${config.ui.testUserEmail}.json`,
    ];
    for (const f of sessionFiles) {
      if (existsSync(f)) {
        unlinkSync(f);
      }
    }

    // Ensure fresh session (not cached) to prevent expiry during long-running tests
    const newSessionPath = await ensureSession(
      {
        adminBaseUrl: config.ui.adminBaseUrl,
        adminUserId: config.ui.adminUserId,
        testUserEmail: config.ui.testUserEmail,
        githubToken: config.ui.githubToken,
        loginHost: config.ui.loginHost,
        testEnv: config.ui.testEnv,
      },
      config.ui.headless,
      process.cwd(),
    );

    const context = await browser.newContext({
      storageState: newSessionPath,
      baseURL: config.ui.baseUrl,
      extraHTTPHeaders: {
        'x-test-github': config.ui.githubToken,
        // Keep alive header to prevent session timeout during long operations
        'Connection': 'keep-alive',
      },
    });

    const page = await context.newPage();

    // Set extended timeouts for navigation and actions during long-running tests
    page.setDefaultTimeout(45_000);
    page.setDefaultNavigationTimeout(60_000);

    try {
      await use(page);
    } finally {
      await context.close();
    }
  },
});

export { expect } from '@playwright/test';
