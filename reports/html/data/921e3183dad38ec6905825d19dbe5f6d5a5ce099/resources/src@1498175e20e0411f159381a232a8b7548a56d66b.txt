/**
 * Tier 2 — lib/ui/pages/base-page.ts
 *
 * Lightweight parent class for all product POMs while core/ui/base-page.ts is
 * still being scaffolded (architecture.md §6). Provides goto + a few thin
 * Playwright wrappers. Move this to core/ui/base-page.ts once the core/ tree is
 * formalised.
 */

import type { Page, Locator } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Absolute or path-relative URL — relative paths use playwright's baseURL. */
  async goto(url: string, opts: { waitForNetworkIdle?: boolean } = {}): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    if (opts.waitForNetworkIdle !== false) {
      await this.page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
    }
  }

  /** Try the primary locator; if it has no visible matches fall back to secondary. */
  async chooseLocator(primary: string, secondary?: string): Promise<Locator> {
    const primaryLoc = this.page.locator(primary);
    const count = await primaryLoc.count();
    if (count > 0) return primaryLoc;
    if (secondary) return this.page.locator(secondary);
    return primaryLoc;
  }
}
