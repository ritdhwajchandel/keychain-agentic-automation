/**
 * Centralized API Request Builder
 *
 * Single source of truth for:
 * - Authentication header injection
 * - Custom header construction (X-User-Id, X-Website, X-User-Type, X-Type-Id, X-Request-Id)
 * - Content-Type header management
 * - URL building with query parameters
 *
 * Following architecture.md §4a: Helper pattern
 * "Filter undefined params; merge required headers; unwrap response envelopes;
 *  provide convenience methods"
 */

import { ApiRequest, CsvRow } from '../types/index.js';

/**
 * Configuration for request building
 * Contains all environment-specific settings centralized from env vars
 */
export interface RequestBuilderConfig {
  baseUrl: string;
  basicAuth: string;
  headers: {
    userId: string;
    website: string;
    userType: string;
    typeId: string;
    requestId: string;
  };
}

/**
 * Centralized request builder - single source of truth for all request construction
 */
export class ApiRequestBuilder {
  constructor(private config: RequestBuilderConfig) {}

  /**
   * Build complete API request from CSV row
   * Main entry point that coordinates all request construction
   */
  buildRequest(row: CsvRow): ApiRequest | null {
    const method = (row['API_Method'] || row['Method'] || 'GET').toUpperCase();
    const apiPath = row['API_Path'] || row['Full_URL'] || '';
    const headersStr = row['Headers'] || '';
    const curlCommand = row['Sample_Curl'] || '';
    let body = row['Request_Body'] || '';

    if (!apiPath) {
      return null;
    }

    // Build URL (includes query parameters for GET)
    const url = this.buildUrl(apiPath, method, row['Required_Parameters'] || '', curlCommand);

    // Build headers (single source of truth for all header logic)
    const headers = this.buildHeaders(headersStr, curlCommand, apiPath);

    // Set Content-Type for mutation methods
    if (['POST', 'PUT', 'PATCH'].includes(method) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    // Replace dynamic placeholders in body (e.g., {TIMESTAMP})
    body = this.replaceDynamicPlaceholders(body);

    // Validate body is valid JSON if present
    if (body && !this.isValidJSON(body)) {
      body = '';
    }

    return {
      method,
      url,
      headers,
      body: body || undefined,
    };
  }

  /**
   * Single source of truth for header construction
   * Handles CSV header mapping, curl extraction, and auth injection
   */
  private buildHeaders(
    headersStr: string,
    curlCommand: string,
    apiPath: string,
  ): Record<string, string> {
    const headers: Record<string, string> = {};

    // Step 1: Extract headers from CSV Headers column
    // Format: "X-User-Id*(R); X-Website*(R); X-User-Type(O); X-Type-Id*(R); X-Request-Id*(R)"
    // The *(R) and (O) suffixes indicate required/optional metadata and must be stripped
    if (headersStr) {
      const headerNames = headersStr.split(';').map((h) => h.trim()).filter(Boolean);
      for (const nameWithMetadata of headerNames) {
        // Strip metadata suffixes: "X-User-Id*(R)" → "X-User-Id", "X-User-Type(O)" → "X-User-Type"
        // Remove anything after and including '*' or '('
        const name = nameWithMetadata.replace(/[\*\(].*$/, '').trim();
        const value = this.mapHeaderNameToValue(name);
        if (value) {
          headers[name] = value;
        }
      }
    }

    // Step 2: Extract explicit headers from curl command
    // This allows curl examples to override CSV headers
    this.extractHeadersFromCurl(curlCommand, headers);

    // Step 3: Resolve X-User-Type with smart defaulting
    // CSV → CSV override → inventory/stock default → config default
    if (!headers['X-User-Type']) {
      headers['X-User-Type'] = this.resolveUserType(apiPath);
    }

    // Step 4: Inject authentication header (single source of truth)
    this.injectAuth(headers);

    return headers;
  }

  /**
   * Map CSV header name to configuration value
   * Single source of truth for CSV header → env var mapping
   */
  private mapHeaderNameToValue(name: string): string {
    switch (name) {
      case 'X-User-Id':
        return this.config.headers.userId;
      case 'X-Website':
        return this.config.headers.website;
      case 'X-User-Type':
        return this.config.headers.userType;
      case 'X-Type-Id':
        return this.config.headers.typeId;
      case 'X-Request-Id':
        return this.config.headers.requestId;
      default:
        return '';
    }
  }

  /**
   * Extract headers from curl command
   * Format: -H 'Name: Value' or -H "Name: Value"
   */
  private extractHeadersFromCurl(
    curlCommand: string,
    headers: Record<string, string>,
  ): void {
    const headerRegex = /-H\s+['"]([^:]+):\s*([^'\"]+)['"]/g;
    let match;
    while ((match = headerRegex.exec(curlCommand)) !== null) {
      const [, name, value] = match;
      headers[name.trim()] = value.trim();
    }
  }

  /**
   * Single source of truth for X-User-Type resolution
   * Decision order: CSV → CSV override → inventory/stock default → config default
   */
  private resolveUserType(apiPath: string): string {
    // Special case: inventory/stock endpoints use MANUFACTURER
    if (apiPath.includes('inventory') || apiPath.includes('stock')) {
      return 'MANUFACTURER';
    }
    // Fall back to configured default
    return this.config.headers.userType;
  }

  /**
   * Single source of truth for authentication injection
   * Adds BASIC auth from configuration
   */
  private injectAuth(headers: Record<string, string>): void {
    if (this.config.basicAuth && !headers['Authorization']) {
      headers['Authorization'] = this.config.basicAuth;
    }
  }

  /**
   * Single source of truth for URL building
   * Handles:
   * - Base URL resolution
   * - Relative path joining
   * - Query parameter extraction from curl
   * - Default pagination parameters
   * - includeServiceItems detection
   */
  private buildUrl(
    apiPath: string,
    method: string,
    requiredParams: string,
    curlCommand: string,
  ): string {
    let url = apiPath.trim();

    // Step 1: Join with base URL if relative path
    if (url.startsWith('/')) {
      const baseUrl = this.config.baseUrl.replace(/\/+$/, '');
      url = baseUrl + url;
    }

    // Step 2: Extract query parameters for GET requests
    if (method === 'GET') {
      // Try to get full URL with params from curl first
      const urlFromCurl = curlCommand.match(/'(https?:\/\/[^']+)'/)?.[1];
      if (urlFromCurl && urlFromCurl.includes('?')) {
        url = urlFromCurl;
      } else if (requiredParams.includes('page')) {
        // Default pagination parameters
        const queryStr = 'page=0&size=50';
        if (requiredParams.includes('includeServiceItems')) {
          url += `?${queryStr}&includeServiceItems=false`;
        } else {
          url += `?${queryStr}`;
        }
      }
    }

    return url;
  }

  /**
   * Replace dynamic placeholders in request body
   * Supported placeholders:
   *   {TIMESTAMP} - Current Unix timestamp (seconds)
   *   {ISO_TIMESTAMP} - ISO 8601 datetime
   *   {UUID} - Random UUID v4
   *   {RANDOM_INT_X} - Random integer 0-X (e.g., {RANDOM_INT_1000})
   */
  private replaceDynamicPlaceholders(str: string): string {
    if (!str) return str;

    // {TIMESTAMP} -> Unix timestamp (seconds)
    str = str.replace(/{TIMESTAMP}/g, Math.floor(Date.now() / 1000).toString());

    // {ISO_TIMESTAMP} -> ISO 8601 datetime
    str = str.replace(/{ISO_TIMESTAMP}/g, new Date().toISOString());

    // {UUID} -> UUID v4
    str = str.replace(/{UUID}/g, this.generateUUID());

    // {RANDOM_INT_X} -> Random integer 0 to X
    str = str.replace(/{RANDOM_INT_(\d+)}/g, (_match, max) => {
      return Math.floor(Math.random() * (parseInt(max, 10) + 1)).toString();
    });

    return str;
  }

  /**
   * Generate a UUID v4
   */
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Check if a string looks like valid JSON
   */
  private isValidJSON(str: string): boolean {
    if (!str || typeof str !== 'string') {
      return false;
    }
    try {
      JSON.parse(str);
      return true;
    } catch {
      return false;
    }
  }
}
