#!/usr/bin/env npx tsx
/* Execute a row from intermediate/1/api.csv */
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadEnvFile } from './auth/env-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get row number from args (default 1)
const rowNumber = parseInt(process.argv[2] || '1', 10);

if (rowNumber < 1) {
  console.error('❌ Row number must be >= 1');
  process.exit(1);
}

// Load environment
// Use shared env loader used by other auth helpers
// This will populate process.env from .env files when available
function loadEnv() {
  const file = loadEnvFile();
  if (file) console.log(`✅ Loaded env from ${file}`);
}

// Simple CSV parser that handles quoted fields
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

// Parse CSV with headers
function parseCSV(content: string): Record<string, string>[] {
  const lines = content.split('\n').filter((l) => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const records: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const record: Record<string, string> = {};

    headers.forEach((header, index) => {
      record[header.trim()] = (values[index] || '').trim();
    });

    records.push(record);
  }

  return records;
}

// Extract headers from the Headers column and Sample_Curl
function parseHeaders(
  headersStr: string,
  curlCommand: string,
  defaultHeaders: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = { ...defaultHeaders };

  // CSV Headers column often contains schema-like entries separated by ';'
  // e.g. "X-User-Id:string:req;X-Website:string:req". Use defaults where available.
  if (headersStr) {
    const parts = headersStr.split(';').map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      // take the header name before any ':' (type) or '=' (value)
      const name = part.split(/[:=]/)[0].trim();
      if (!name) continue;
      if (defaultHeaders[name]) headers[name] = defaultHeaders[name];
    }
  }

  // Extract explicit headers from curl command (-H 'Name: Value') and override
  const headerRegex = /-H\s+['"]([^:]+):\s*([^'\"]+)['"]/g;
  let match;
  while ((match = headerRegex.exec(curlCommand)) !== null) {
    const [, name, value] = match;
    headers[name.trim()] = value.trim();
  }

  // If Authorization not provided, allow environment-provided basic auth
  if (!headers['Authorization'] && process.env.KEYCHAIN_OS_BASIC_AUTH) {
    headers['Authorization'] = process.env.KEYCHAIN_OS_BASIC_AUTH;
  }

  return headers;
}

// Read and parse CSV
function readUrlRow(rowNum: number): {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
} | null {
  const csvPath = path.join(__dirname, 'intermediate/1/api.csv');

  if (!fs.existsSync(csvPath)) {
    console.error(`❌ CSV not found at ${csvPath}`);
    return null;
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const records = parseCSV(csvContent);

  if (rowNum > records.length) {
    console.error(`❌ Row ${rowNum} does not exist. CSV has ${records.length} rows`);
    return null;
  }

  const row = records[rowNum - 1]; // Convert to 0-indexed
  const method = (row.Method || 'GET').toUpperCase();
  let url = row.Full_URL;
  const curlCommand = row.Sample_Curl || '';

  if (!url) {
    console.error(`❌ No URL found in row ${rowNum}`);
    return null;
  }

  // Build full URL from environment if relative path is provided
  if (url.startsWith('/')) {
    let baseUrl = process.env.KEYCHAIN_OS_API_BASE_URL || 'https://keychain-os-erp-uat.keychain.com/erp';
    // Remove trailing /erp if path already starts with /erp
    if (url.startsWith('/erp') && baseUrl.endsWith('/erp')) {
      baseUrl = baseUrl.slice(0, -4);
    }
    url = baseUrl.replace(/\/+$/, '') + url;
  }

  // Build some sensible defaults from environment
  const envDefaults: Record<string, string> = {
    'X-Website': process.env.X_WEBSITE || process.env.KEYCHAIN_WEBSITE || 'keychain',
  };
  if (process.env.ADMIN_USER_ID) envDefaults['X-User-Id'] = process.env.ADMIN_USER_ID;
  if (process.env.TEST_USER_ID) envDefaults['X-User-Id'] = envDefaults['X-User-Id'] || process.env.TEST_USER_ID;
  if (process.env.KEYCHAIN_TYPE_ID) envDefaults['X-Type-Id'] = process.env.KEYCHAIN_TYPE_ID;
  if (process.env.KEYCHAIN_OS_BASIC_AUTH) envDefaults['Authorization'] = process.env.KEYCHAIN_OS_BASIC_AUTH;

  const headers = parseHeaders(row.Headers || '', curlCommand, envDefaults);

  // Add default content-type for POST/PUT
  if (['POST', 'PUT', 'PATCH'].includes(method) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return {
    method,
    url,
    headers,
    body: row.Request_Body || undefined,
  };
}

// Append a note to CSV row about what's missing
async function logMissingItem(
  rowNum: number,
  issue: string,
  details: Record<string, any> = {}
): Promise<void> {
  const csvPath = path.join(__dirname, 'intermediate/1/api.csv');
  const logsDir = path.join(path.dirname(csvPath), 'issues');
  
  // Create logs directory if it doesn't exist
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }

  // Log to a separate issues file
  const issueLog = path.join(logsDir, 'row-issues.jsonl');
  const timestamp = new Date().toISOString();
  const entry = JSON.stringify({
    timestamp,
    row: rowNum,
    issue,
    details,
  });

  fs.appendFileSync(issueLog, entry + '\n');
  console.log(`\n📝 Issue logged to ${issueLog}`);
}

// Append pass/fail result for a row
async function logResult(rowNum: number, success: boolean, statusCode: number, details: Record<string, any> = {}) {
  const csvPath = path.join(__dirname, 'intermediate/1/api.csv');
  const outDir = path.join(path.dirname(csvPath));
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const resultFile = path.join(outDir, 'row-results.jsonl');
  const entry = JSON.stringify({ timestamp: new Date().toISOString(), row: rowNum, success, statusCode, details });
  fs.appendFileSync(resultFile, entry + '\n');
  console.log(`🗂️  Result logged to ${resultFile}`);
}

// Report missing fields interactively
async function reportMissing(
  rowNum: number,
  urlData: any,
  response: any,
  missingItems: string[]
): Promise<void> {
  console.log(`\n⚠️  Missing or incorrect items detected:`);
  missingItems.forEach((item, i) => {
    console.log(`   ${i + 1}. ${item}`);
  });

  // Log the issues
  await logMissingItem(rowNum, 'Response validation failed', {
    method: urlData.method,
    url: urlData.url,
    status: response.status,
    missingItems,
    response: typeof response.data === 'object' ? response.data : String(response.data).substring(0, 200),
  });

  console.log(`\n💡 To fix: Update row ${rowNum} in the CSV with missing headers or parameters`);
  console.log(`📝 Issues logged to: intermediate/1/issues/row-issues.jsonl`);
}

// Validate response and identify missing items
function validateResponse(response: any): string[] {
  const missing: string[] = [];

  // Check if response has expected structure
  if (!response.data) {
    missing.push('Response has no data');
  } else if (typeof response.data === 'string' && response.data.includes('error')) {
    missing.push(`Error in response: ${response.data.substring(0, 100)}`);
  } else if (response.data.error || response.data.message?.includes('error')) {
    missing.push(`API error: ${JSON.stringify(response.data).substring(0, 150)}`);
  }

  return missing;
}

// Main execution
async function main() {
  console.log(`\n📡 Execute URL Row Script`);
  console.log('================================');
  console.log(`Row: ${rowNumber}`);

  loadEnv();

  const urlData = readUrlRow(rowNumber);
  if (!urlData) {
    process.exit(1);
  }

  console.log(`Method: ${urlData.method}`);
  console.log(`URL:    ${urlData.url}`);
  console.log(`Request Headers:`);
  console.log(JSON.stringify(urlData.headers, null, 2));
  if (urlData.body) {
    console.log(`\nRequest Body:`);
    try {
      console.log(JSON.stringify(JSON.parse(urlData.body), null, 2));
    } catch {
      console.log(urlData.body);
    }
  }

  try {
    console.log(`\n🔄 Executing request...`);

    let requestData: any = undefined;
    if (urlData.body) {
      try {
        requestData = JSON.parse(urlData.body);
      } catch {
        requestData = urlData.body;
      }
    }

    const response = await axios({
      method: urlData.method as any,
      url: urlData.url,
      headers: urlData.headers,
      data: requestData,
      validateStatus: () => true, // Don't throw on any status
    });

    console.log(`\n📊 Response Status: ${response.status}`);

    const success = response.status >= 200 && response.status < 300;
    if (success) {
      console.log(`✅ SUCCESS: Got ${response.status} response`);
      if (response.data) {
        console.log(`\nResponse Preview:`);
        const preview = JSON.stringify(response.data).substring(0, 500);
        console.log(preview + (JSON.stringify(response.data).length > 500 ? '...' : ''));
      }

      // Even on 200, check for validation issues
      const missing = validateResponse(response);
      if (missing.length > 0) {
        await reportMissing(rowNumber, urlData, response, missing);
      }
      await logResult(rowNumber, true, response.status, { preview: typeof response.data === 'object' ? response.data : String(response.data).substring(0,200) });
      process.exit(0);
    } else {
      console.log(`⚠️  Got status ${response.status}`);
      if (response.data) {
        console.log(`\nResponse:`);
        console.log(JSON.stringify(response.data, null, 2).substring(0, 500));
      }

      // Log what went wrong
      const missing = [
        `Unexpected status code: ${response.status}`,
        ...validateResponse(response),
      ];
      await reportMissing(rowNumber, urlData, response, missing);
      await logResult(rowNumber, false, response.status, { missing });
      process.exit(1);
    }
  } catch (error) {
    console.error(`\n❌ Error executing request:`);
    const errorDetails: string[] = [];

    if (axios.isAxiosError(error)) {
      console.error(`Status: ${error.response?.status}`);
      console.error(`Message: ${error.message}`);
      if (error.response?.data) {
        console.error(`Response: ${JSON.stringify(error.response.data)}`);
      }
      errorDetails.push(`Axios Error: ${error.message}`);
      if (error.response?.status) {
        errorDetails.push(`HTTP Status: ${error.response.status}`);
      }
    } else {
      console.error(error);
      errorDetails.push(`Error: ${String(error)}`);
    }

    await logMissingItem(rowNumber, 'Request execution failed', {
      method: urlData.method,
      url: urlData.url,
      errors: errorDetails,
    });

    console.log(`\n📝 Error logged to: intermediate/1/issues/row-issues.jsonl`);
    process.exit(1);
  }
}

main();
