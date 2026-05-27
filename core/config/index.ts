/**
 * Configuration - separates variable values from constant code
 * All values are loaded from environment (.env.uat or process.env)
 */

import { getEnv } from '../utils/env-loader.js';

export interface Config {
  api: {
    baseUrl: string;
    basicAuth: string;
  };
  headers: {
    userId: string;
    website: string;
    userType: string;
    typeId: string;
    requestId: string;
  };
  ui: {
    baseUrl: string;
    testEnv: string;
    adminBaseUrl: string;
    adminUserId: string;
    testUserEmail: string;
    githubToken: string;
    loginHost: string;
    headless: boolean;
  };
}

/**
 * Derive the login host from TEST_ENV
 */
function resolveLoginHost(testEnv: string): string {
  const overrideHost = getEnv('KEYCHAIN_LOGIN_HOST', '');
  if (overrideHost) return overrideHost;

  switch (testEnv) {
    case 'uat':
      return 'uat-os.keychain.com';
    case 'prod':
      return 'www.keychain.com';
    default:
      return 'staging.keychain.com';
  }
}

/**
 * Derive admin base URL from TEST_ENV
 */
function resolveAdminBaseUrl(testEnv: string): string {
  const override = getEnv('BASE_URL_ADMIN', '');
  // Accept the override only when it's genuinely env-specific (not the bare prod URL
  // that temp/magiclink.ts used as a hardcoded default).
  if (override && override !== 'https://admin.keychain.com') return override;

  switch (testEnv) {
    case 'uat':
      return 'https://admin-uat.keychain.com';
    case 'prod':
      return 'https://admin.keychain.com';
    default:
      return 'https://admin-staging.keychain.com';
  }
}

/**
 * Load configuration from environment
 */
export function loadConfig(): Config {
  const testEnv = (getEnv('TEST_ENV') || getEnv('NODE_ENV') || 'uat').toLowerCase();

  return {
    api: {
      baseUrl: getEnv('KEYCHAIN_OS_API_BASE_URL', 'https://keychain-os-erp-uat.keychain.com/erp'),
      basicAuth: getEnv('KEYCHAIN_OS_BASIC_AUTH', ''),
    },
    headers: {
      userId: getEnv('KEYCHAIN_OS_USER_ID', ''),
      website: getEnv('KEYCHAIN_OS_WEBSITE', 'keychain'),
      userType: getEnv('KEYCHAIN_OS_USER_TYPE', ''),
      typeId: getEnv('KEYCHAIN_OS_TYPE_ID') || getEnv('KEYCHAIN_TYPE_ID', ''),
      requestId: getEnv('KEYCHAIN_OS_REQUEST_ID') || getEnv('X_REQUEST_ID', ''),
    },
    ui: {
      baseUrl: getEnv('KEYCHAIN_OS_BASE_URL') || getEnv('KEYCHAIN_OS_UI_BASE_URL', ''),
      testEnv,
      adminBaseUrl: resolveAdminBaseUrl(testEnv),
      adminUserId: getEnv('ADMIN_USER_ID', ''),
      testUserEmail: getEnv('TEST_USER_EMAIL', ''),
      githubToken: getEnv('X_TEST_GITHUB_TOKEN') || getEnv('ADMIN_TEST_GITHUB', ''),
      loginHost: resolveLoginHost(testEnv),
      headless: getEnv('HEADLESS', 'true') !== 'false',
    },
  };
}
