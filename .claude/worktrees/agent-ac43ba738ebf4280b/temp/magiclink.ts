/* eslint-disable @typescript-eslint/no-require-imports, no-undef, @typescript-eslint/ban-ts-comment */
// @ts-nocheck
const { chromium } = require('@playwright/test');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Load .env.<TEST_ENV> before reading any env vars. Explicit env vars always win.
const _rawEnv = (process.env.TEST_ENV || process.env.NODE_ENV || 'stg').toLowerCase();
const _envFile = path.join(__dirname, '..', `.env.${_rawEnv}`);
if (fs.existsSync(_envFile)) {
  const lines = fs.readFileSync(_envFile, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = val;
  }
  console.log(`[env] Loaded ${_envFile}`);
} else {
  console.warn(`[env] No env file found at ${_envFile}, using process env only`);
}

const X_TEST_GITHUB_TOKEN = process.env.X_TEST_GITHUB_TOKEN || 'p3LpDwgKkZCK4WecKr9qgHTuJQkvEtQa';

// Pick admin + login hosts based on TEST_ENV (stg|uat|prod). Explicit env vars win.
const TEST_ENV = (process.env.TEST_ENV || process.env.NODE_ENV || 'stg').toLowerCase();

// Map TEST_ENV to correct admin URL
const adminUrlMap = {
  uat: 'https://admin-uat.keychain.com',
  stg: 'https://admin-staging.keychain.com',
  prod: 'https://admin.keychain.com',
};

// Use TEST_ENV-based URL unless explicitly overridden with a non-default URL
let BASE_URL_ADMIN = process.env.BASE_URL_ADMIN;
const expectedUrl = adminUrlMap[TEST_ENV] || 'https://admin.keychain.com';
if (!BASE_URL_ADMIN || BASE_URL_ADMIN === 'https://admin.keychain.com') {
  BASE_URL_ADMIN = expectedUrl;
}
const KEYCHAIN_LOGIN_HOST =
  process.env.KEYCHAIN_LOGIN_HOST ||
  (TEST_ENV === 'uat'
    ? 'uat-os.keychain.com'
    : TEST_ENV === 'prod'
      ? 'www.keychain.com'
      : 'staging.keychain.com');
const userEmail = process.env.TEST_USER_EMAIL || 'erp-sweet-dreams@keychain.com';
const ADMIN_USER_ID = process.env.ADMIN_USER_ID;
const cwd = process.cwd();

console.log('\n📋 Magic Link Session Generation');
console.log('================================');
console.log(`Env:    ${TEST_ENV}`);
console.log(`User:   ${userEmail}`);
console.log(`Admin:  ${BASE_URL_ADMIN}`);
console.log(`Login:  ${KEYCHAIN_LOGIN_HOST}`);
console.log(`CWD:    ${cwd}\n`);

async function getMagicLink() {
  console.log('🔗 Fetching magic link from admin API...');

  try {
    // Get user ID first
    const requestHeaders = {
      'x-user-id': ADMIN_USER_ID,
      'x-user-type': 'INTERNAL',
      'x-website': 'admin',
      'x-user-roles': 'ADMIN',
      'x-test-github': X_TEST_GITHUB_TOKEN,
      'x-service-id': 'user-service',
    };
    console.log('📤 Request headers:', JSON.stringify(requestHeaders, null, 2));
    const userRes = await axios.get(`${BASE_URL_ADMIN}/api/user`, {
      headers: {
        'x-user-id': ADMIN_USER_ID,
        'x-user-type': 'INTERNAL',
        'x-website': 'admin',
        'x-user-roles': 'ADMIN',
        'x-test-github': X_TEST_GITHUB_TOKEN,
        'x-service-id': 'user-service',
      },
      params: {
        email: userEmail,
        size: 10,
        page: 1,
      },
    });

    // Find the exact user match (not the dev version)
    const user = userRes.data.payload.find((u) => u.email === userEmail);
    if (!user) {
      throw new Error(`User not found: ${userEmail}`);
    }
    const userId = user.userId;
    console.log(`✓ User ID: ${userId}`);

    // Get magic link
    const linkRes = await axios.get(`${BASE_URL_ADMIN}/api/user/magicLink?userId=${userId}`, {
      headers: {
        accept: 'application/json, text/plain, */*',
        'x-user-id': ADMIN_USER_ID,
        'x-user-type': 'INTERNAL',
        'x-website': 'admin',
        'x-test-github': X_TEST_GITHUB_TOKEN,
        'x-service-id': 'user-service',
      },
    });

    const magicLink = linkRes.data.payload;
    console.log(`✓ Magic link received\n`);
    return magicLink;
  } catch (error) {
    console.error('❌ Failed to get magic link:', error.response?.data || error.message);
    throw error;
  }
}

async function generateSession() {
  const magicLink = await getMagicLink();

  // Rewrite the magic-link host so the resulting session cookies are scoped to
  // the right env (staging.keychain.com / uat.keychain.com). The admin API
  // always returns the production host on the link itself.
  const LOGIN_HOST = KEYCHAIN_LOGIN_HOST;
  const rewrittenLink = magicLink.replace(
    /https?:\/\/(www|staging|uat|app)\.keychain\.com/i,
    `https://${LOGIN_HOST}`,
  );
  if (rewrittenLink !== magicLink) {
    console.log(`✓ Rewrote magic-link host → ${LOGIN_HOST}`);
  }

  console.log('🌐 Opening browser and authenticating...');
  const browser = await chromium.launch({ headless: false });

  try {
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
      extraHTTPHeaders: {
        'x-test-github': X_TEST_GITHUB_TOKEN,
      },
    });

    const page = await context.newPage();

    console.log(`⏳ Navigating to magic link on ${LOGIN_HOST}...`);
    await page.goto(rewrittenLink, { waitUntil: 'domcontentloaded', timeout: 30000 });
    console.log(`✓ Navigation successful, URL: ${page.url()}\n`);

    // SuperTokens passwordless verify renders a "Click here to Login" CTA after
    // it has the linkCode/hash ready. We must click it for the backend to
    // consume the link and write the post-auth session cookie.
    console.log('⏳ Waiting for verify CTA ("Click here to Login")...');
    const loginCta = page.getByRole('button', { name: /click here to login/i }).first();
    const signinCta=page.locator('[data-test-id="LOGIN_BUTTON_CLICKED"]');
    try {
      await loginCta.waitFor({ state: 'visible', timeout: 30000 });
      console.log('✓ Verify CTA found, clicking...');
      await loginCta.click();



    } catch {
      // Fallback to older selector if the CTA copy changes.
      const fallback = page.locator('#auth-check-button').first();
      if (await fallback.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('ℹ️  Falling back to #auth-check-button');
        await fallback.click();
      } else {
        console.log('⚠️  No verify CTA visible — auth flow may not complete');
      }
    }

    // Wait until we leave /auth/verify (redirect to dashboard or home)
    try {
      await page.waitForURL((url) => !url.toString().includes('/auth/verify'), { timeout: 30000 });
      console.log(`✓ Verification complete, landed at: ${page.url()}`);
    } catch {
      console.log(`⚠️  Still on verify URL after 30s: ${page.url()}`);
    }
    await signinCta.waitFor({ state: 'visible', timeout: 30000 });
      console.log('✓ Verify CTA found, clicking...');
      await signinCta.click();
    // Belt-and-braces: wait for networkidle so any post-redirect cookie set finishes
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    console.log('✓ Authentication flow finished\n');

    console.log('💾 Saving session state...');
    const slug = userEmail.split('@')[0].toLowerCase().replace(/\s+/g, '-');
    const sessionPath = path.join(cwd, `session-${slug}.json`);

    await context.storageState({ path: sessionPath });
    console.log(`✅ Session saved: ${sessionPath}\n`);

    // Verify session file was created
    if (fs.existsSync(sessionPath)) {
      const stats = fs.statSync(sessionPath);
      console.log(`📊 Session file: ${stats.size} bytes`);
    }

    await context.close();
  } finally {
    await browser.close();
  }
}

generateSession().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});