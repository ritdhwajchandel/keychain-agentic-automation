/**
 * Magic Link Authentication Helper
 *
 * Reusable auth module for obtaining a Playwright storage state via magic link.
 *
 * Responsibilities (DRY, single-responsibility):
 * 1. Call admin API to resolve userId for a test email
 * 2. Call admin API to get the magic link URL
 * 3. Rewrite the magic-link host to match the target TEST_ENV
 * 4. Launch a Playwright browser, navigate to the link, click the verify CTA
 * 5. Save the session as a JSON storage state file
 * 6. Return the path of the stored session
 *
 * Session freshness:
 * - Sessions are stored as session-{email-slug}.json in the project root
 * - Sessions younger than SESSION_TTL_MINUTES are reused (default 30 min)
 * - Stale sessions are deleted and re-generated
 *
 * This module purposefully has NO knowledge of ui.csv or test rows.
 * It is designed to be called from execute-ui-row.ts and any future test modules.
 */

import fs from 'fs';
import path from 'path';
import { chromium } from '@playwright/test';
import { MagicLinkAuthConfig } from '../types/index.js';

const SESSION_TTL_MINUTES = 30;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Derive a filesystem-safe slug from an email address
 * e.g. "erp-sweet-dreams@keychain.com" → "erp-sweet-dreams"
 */
function emailToSlug(email: string): string {
  return email.split('@')[0].toLowerCase().replace(/\s+/g, '-');
}

/**
 * Absolute path to the session file for a given email
 */
function sessionFilePath(email: string, cwd: string = process.cwd()): string {
  return path.join(cwd, `session-${emailToSlug(email)}.json`);
}

/**
 * Check whether a session file exists and is fresh enough to reuse
 */
export function isSessionFresh(email: string, cwd: string = process.cwd()): boolean {
  const sessionPath = sessionFilePath(email, cwd);
  if (!fs.existsSync(sessionPath)) return false;

  const stats = fs.statSync(sessionPath);
  const ageMinutes = (Date.now() - stats.mtimeMs) / (1000 * 60);
  return ageMinutes < SESSION_TTL_MINUTES;
}

/**
 * Return the path to a fresh session, or null if none exists / it is stale
 */
export function getFreshSessionPath(email: string, cwd: string = process.cwd()): string | null {
  const sessionPath = sessionFilePath(email, cwd);

  if (!fs.existsSync(sessionPath)) return null;

  const stats = fs.statSync(sessionPath);
  const ageMinutes = (Date.now() - stats.mtimeMs) / (1000 * 60);

  if (ageMinutes < SESSION_TTL_MINUTES) {
    return sessionPath;
  }

  // Stale — delete so next call regenerates
  fs.unlinkSync(sessionPath);
  return null;
}

// ─── Admin API calls ──────────────────────────────────────────────────────────

/**
 * Build the common request headers for admin API calls
 */
function buildAdminHeaders(config: MagicLinkAuthConfig): Record<string, string> {
  return {
    accept: 'application/json, text/plain, */*',
    'x-user-id': config.adminUserId,
    'x-user-type': 'INTERNAL',
    'x-website': 'admin',
    'x-user-roles': 'ADMIN',
    'x-test-github': config.githubToken,
    'x-service-id': 'user-service',
  };
}

/**
 * Resolve userId for the test email via admin API
 */
async function resolveUserId(config: MagicLinkAuthConfig): Promise<string> {
  const url = new URL(`${config.adminBaseUrl}/api/user`);
  url.searchParams.set('email', config.testUserEmail);
  url.searchParams.set('size', '10');
  url.searchParams.set('page', '1');

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: buildAdminHeaders(config),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Admin user lookup failed [${res.status}]: ${body}`);
  }

  const json = await res.json();
  const users: Array<{ email: string; userId: string }> = json?.payload ?? [];
  const match = users.find((u) => u.email === config.testUserEmail);

  if (!match) {
    throw new Error(
      `User not found in admin API for email: ${config.testUserEmail}. ` +
      `Got ${users.length} user(s) in response.`,
    );
  }

  return match.userId;
}

/**
 * Fetch the magic link for a given userId from admin API
 */
async function fetchMagicLink(userId: string, config: MagicLinkAuthConfig): Promise<string> {
  const url = `${config.adminBaseUrl}/api/user/magicLink?userId=${encodeURIComponent(userId)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: buildAdminHeaders(config),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Magic link fetch failed [${res.status}]: ${body}`);
  }

  const json = await res.json();
  const link = json?.payload;

  if (!link || typeof link !== 'string') {
    throw new Error('Magic link payload was empty or not a string');
  }

  return link;
}

/**
 * Rewrite the host in a magic link to match the target environment.
 * The admin API always returns links with the production host; we swap it
 * out so the resulting session cookies are scoped to the right env.
 */
function rewriteMagicLinkHost(magicLink: string, loginHost: string): string {
  const rewritten = magicLink.replace(
    /https?:\/\/(www|staging|uat|uat-os|app)\.keychain\.com/i,
    `https://${loginHost}`,
  );

  if (rewritten !== magicLink) {
    console.log(`   [auth] Magic-link host rewritten → ${loginHost}`);
  }

  return rewritten;
}

// ─── Browser interaction ──────────────────────────────────────────────────────

/**
 * Open a headless (or headed) browser, navigate to the magic link,
 * click the verify CTA, wait for redirect, and save storage state.
 *
 * Returns the path to the saved session file.
 */
async function navigateAndSaveSession(
  magicLink: string,
  config: MagicLinkAuthConfig,
  headless: boolean,
  cwd: string,
): Promise<string> {
  const browser = await chromium.launch({ headless });

  try {
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
      extraHTTPHeaders: {
        'x-test-github': config.githubToken,
      },
    });

    const page = await context.newPage();

    console.log(`   [auth] Navigating to magic link on ${config.loginHost}...`);
    await page.goto(magicLink, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    console.log(`   [auth] Landed at: ${page.url()}`);

    // SuperTokens passwordless verify renders a "Click here to Login" CTA.
    // We must click it for the backend to consume the link and write the session cookie.
    const loginCta = page.getByRole('button', { name: /click here to login/i }).first();
    const signinCta = page.locator('[data-test-id="LOGIN_BUTTON_CLICKED"]');

    try {
      await loginCta.waitFor({ state: 'visible', timeout: 30_000 });
      console.log('   [auth] CTA visible, clicking...');
      await loginCta.click();
    } catch {
      // Try the data-test-id variant before giving up
      const fallback = page.locator('#auth-check-button').first();
      if (await fallback.isVisible({ timeout: 3_000 }).catch(() => false)) {
        console.log('   [auth] Using fallback #auth-check-button');
        await fallback.click();
      } else {
        console.warn('   [auth] No verify CTA visible — auth may not complete');
      }
    }

    // Wait until browser leaves /auth/verify (redirect to dashboard/home)
    try {
      await page.waitForURL(
        (url) => !url.toString().includes('/auth/verify'),
        { timeout: 30_000 },
      );
      console.log(`   [auth] Verification complete, landed at: ${page.url()}`);
    } catch {
      console.warn(`   [auth] Still on verify URL after 30s: ${page.url()}`);
    }

    // Belt-and-braces: try the data-test-id CTA if still on verify page
    try {
      if (page.url().includes('/auth/verify')) {
        await signinCta.waitFor({ state: 'visible', timeout: 10_000 });
        await signinCta.click();
        await page.waitForURL(
          (url) => !url.toString().includes('/auth/verify'),
          { timeout: 20_000 },
        );
      }
    } catch {
      // Best-effort
    }

    // Wait for any post-redirect cookie writes to complete
    await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});

    // Save session
    const sessionPath = sessionFilePath(config.testUserEmail, cwd);
    await context.storageState({ path: sessionPath });
    console.log(`   [auth] Session saved: ${sessionPath}`);

    await context.close();
    return sessionPath;
  } finally {
    await browser.close();
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Ensure an authenticated session exists for `config.testUserEmail`.
 *
 * - If a fresh session file exists (<5 min old) it is returned immediately.
 * - Otherwise a new session is generated via magic link and saved to disk.
 *
 * @param config    Auth configuration (admin URL, user email, tokens, env)
 * @param headless  Whether to run Playwright headlessly (default true)
 * @param cwd       Directory where session-*.json files are stored
 * @returns         Absolute path to the session JSON file
 */
export async function ensureSession(
  config: MagicLinkAuthConfig,
  headless: boolean = true,
  cwd: string = process.cwd(),
): Promise<string> {
  // 1. Check for a fresh existing session
  const existing = getFreshSessionPath(config.testUserEmail, cwd);
  if (existing) {
    console.log(`   [auth] Reusing fresh session: ${existing}`);
    return existing;
  }

  console.log(`   [auth] Generating new session for ${config.testUserEmail}...`);

  // 2. Resolve the user's internal userId via admin API
  const userId = await resolveUserId(config);
  console.log(`   [auth] Resolved userId: ${userId}`);

  // 3. Fetch the magic link
  const rawLink = await fetchMagicLink(userId, config);

  // 4. Rewrite host to match the target environment
  const link = rewriteMagicLinkHost(rawLink, config.loginHost);

  // 5. Navigate & save session
  const sessionPath = await navigateAndSaveSession(link, config, headless, cwd);
  return sessionPath;
}
