/**
 * Playwright configuration — drives spec runs for the keychain-e2egen project.
 *
 * Environment-specific values are read from the on-disk .env.<TEST_ENV> file
 * via src/utils/env-loader.ts. NEVER hard-code values here.
 *
 * Spec layout (per docs/architecture.md):
 *   src/tests/{product}/{module}/*.spec.ts
 *
 * The first feature wired here is features/test1.feature
 *   →  src/tests/os/inventory/test1.spec.ts
 */
import { defineConfig, devices } from '@playwright/test';
import { loadEnv, getEnv } from './core/utils/env-loader.js';

// Materialise .env.uat into process.env so spec files inherit it
loadEnv();

const HEADLESS = getEnv('HEADLESS', 'true') !== 'false';
const UI_BASE_URL =
  getEnv('KEYCHAIN_OS_UI_BASE_URL', '') || getEnv('KEYCHAIN_OS_BASE_URL', '');

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 300_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
  ],
  use: {
    baseURL: UI_BASE_URL,
    headless: HEADLESS,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    extraHTTPHeaders: {
      'x-test-github': getEnv('X_TEST_GITHUB_TOKEN') || getEnv('ADMIN_TEST_GITHUB', ''),
    },
  },
  projects: [
    {
      name: 'os-inventory',
      testMatch: 'os/inventory/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'os-purchasing',
      testMatch: 'os/purchasing/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
