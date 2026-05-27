/**
 * Type definitions for API and UI execution
 */

export interface ApiRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: any;
}

export interface CsvRow {
  [key: string]: string;
}

export interface ExecutorConfig {
  baseUrl: string;
  basicAuth: string;
  userId: string;
  userType: string;
  typeId: string;
  website: string;
  requestId: string;
}

// ─── UI / Browser types ──────────────────────────────────────────────────────

/**
 * A single row from intermediate/ui.csv mapped to typed fields
 */
export interface UiRow {
  /** Relative or absolute URL to navigate to */
  URL: string;
  /** BDD scenario identifier e.g. "INV-001" */
  Scenarios: string;
  /** Primary CSS/attribute selector to count after navigation */
  Primary_Selector: string;
  /** Fallback selector when primary fails */
  Secondary_Selector: string;
  /** Fixture identifiers (semicolon-separated) */
  Fixture_Setup: string;
  Fixture_Description: string;
  /** Playwright action: navigate | fill | click | select | validate */
  Action: string;
  /** Required parameters (semicolon-separated tokens like {itemName}) */
  Parameters_Required: string;
  /** Optional parameters */
  Parameters_Optional: string;
  /** Whether this row requires an authenticated session ("true" | "false") */
  Login_Required: string;
  /** Human-readable check description */
  Validation_Checkpoint: string;
  /** Selector confidence 0-100 */
  Confidence_Percent: string;
}

/**
 * Result of executing a single UI row
 */
export interface UiRowResult {
  rowNumber: number;
  success: boolean;
  elementCount: number;
  selectorUsed: string;
  error?: string;
  url: string;
}

/**
 * Configuration needed for magic-link authentication
 */
export interface MagicLinkAuthConfig {
  adminBaseUrl: string;
  adminUserId: string;
  testUserEmail: string;
  githubToken: string;
  loginHost: string;
  testEnv: string;
}

/**
 * Options for launching a browser context
 */
export interface BrowserOptions {
  headless: boolean;
  githubToken: string;
  storageStatePath?: string;
}
