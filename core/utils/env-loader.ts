/**
 * Environment loader - loads .env.uat without external dependencies
 */

import fs from 'fs';
import path from 'path';

/**
 * Parse a .env file line by line
 * Handles comments and simple key=value pairs
 */
function parseEnvFile(content: string): Record<string, string> {
  const result: Record<string, string> = {};

  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();

    // Skip empty lines and comments
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    // Find the first = sign
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) {
      continue;
    }

    const key = trimmed.substring(0, eqIndex).trim();
    let value = trimmed.substring(eqIndex + 1).trim();

    // Remove surrounding quotes if present
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    if (key) {
      result[key] = value;
    }
  }

  return result;
}

/**
 * Load environment variables from .env.uat
 * Falls back to process.env if file not found
 * Returns the loaded config object
 */
export function loadEnv(): Record<string, string> {
  const envPath = path.resolve(process.cwd(), '.env.uat');

  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    const envVars = parseEnvFile(content);

    // Merge with process.env (process.env takes precedence), filter undefineds
    const merged: Record<string, string> = { ...envVars };
    for (const [k, v] of Object.entries(process.env)) {
      if (v !== undefined) merged[k] = v;
    }
    return merged;
  }

  // If file doesn't exist, return process.env with undefined values filtered out
  const filtered: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (v !== undefined) filtered[k] = v;
  }
  return filtered;
}

/**
 * Get a specific environment variable
 */
export function getEnv(key: string, defaultValue?: string): string {
  const env = loadEnv();
  return env[key] || defaultValue || '';
}

/**
 * Convert BASIC_AUTH header (Basic YWRtaW46YWRtaW4xMjM=) to BEARER token
 * Decodes the base64, extracts username:password, and creates a Bearer token
 */
export function convertBasicAuthToBearer(basicAuth: string): string {
  if (!basicAuth) return '';

  // Remove "Basic " prefix if present
  const authValue = basicAuth.replace(/^Basic\s+/i, '').trim();

  // Decode base64
  const decoded = Buffer.from(authValue, 'base64').toString('utf-8');

  // Extract username and password (format: username:password)
  const [username, password] = decoded.split(':');

  if (!username || !password) {
    return '';
  }

  // Create bearer token (in this case, just "username:password" for Bearer)
  // But following standard BEARER token format, we encode username:password in base64
  const bearerValue = Buffer.from(`${username}:${password}`).toString('base64');

  return `Bearer ${bearerValue}`;
}
