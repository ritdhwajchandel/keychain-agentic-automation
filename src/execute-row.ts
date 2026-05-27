#!/usr/bin/env npx tsx
/**
 * API Row Executor - reads from api.csv and executes API requests
 *
 * Usage:
 *   npx tsx src/execute-row.ts <feature>             - execute all rows from intermediate/<feature>
 *   npx tsx src/execute-row.ts <feature> 1           - execute row 1 from intermediate/<feature>
 *   npx tsx src/execute-row.ts <feature> 1 2 3       - execute rows 1, 2, 3 from intermediate/<feature>
 */

import { loadEnv } from '../core/utils/env-loader.js';
import { readCSVFile, getCSVRow, getCSVRowCount } from '../core/utils/csv-parser.js';
import { executeRequest, isSuccessResponse, getErrorMessage } from '../core/api/client.js';
import { loadConfig } from '../core/config/index.js';
import { ApiRequestBuilder, RequestBuilderConfig } from '../core/api/request-builder.js';
import { ApiRequest, CsvRow } from '../core/types/index.js';

/**
 * Log with timestamp and emoji
 */
function log(emoji: string, message: string) {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  console.log(`[${timestamp}] ${emoji}  ${message}`);
}


/**
 * Build API request from CSV row using centralized RequestBuilder
 * Single source of truth: RequestBuilder handles ALL request construction logic
 */
function buildRequest(
  row: CsvRow,
  requestBuilder: ApiRequestBuilder,
): ApiRequest | null {
  const request = requestBuilder.buildRequest(row);

  // Log if request body was skipped (schema description instead of JSON)
  if (row['Request_Body'] && request && !request.body) {
    log('⚠️ ', `Request_Body is a schema description, not JSON payload - skipping body`);
  }

  return request;
}

/**
 * Log request details
 */
function logRequest(rowNum: number, request: ApiRequest) {
  log('📡', `Row ${rowNum}: ${request.method} ${request.url}`);

  // Log sensitive headers masked
  const maskedHeaders = { ...request.headers };
  if (maskedHeaders['Authorization']) {
    maskedHeaders['Authorization'] = maskedHeaders['Authorization'].substring(0, 20) + '...';
  }

  console.log('   Headers:', JSON.stringify(maskedHeaders, null, 2)
    .split('\n')
    .map((l, i) => i === 0 ? l : '   ' + l)
    .join('\n'));

  if (request.body) {
    console.log('   Body:', JSON.stringify(JSON.parse(request.body), null, 2)
      .split('\n')
      .map((l, i) => i === 0 ? l : '   ' + l)
      .join('\n'));
  }
}

/**
 * Log response details
 */
function logResponse(response: any) {
  const success = isSuccessResponse(response);
  const emoji = success ? '✅' : '⚠️ ';

  log(emoji, `Status ${response.status}: ${response.statusText}`);

  if (response.data) {
    const preview = JSON.stringify(response.data).substring(0, 300);
    console.log('   Response:', preview + (JSON.stringify(response.data).length > 300 ? '...' : ''));
  }
}

/**
 * Execute a single row
 */
async function executeRow(rowNum: number, rows: CsvRow[], requestBuilder: ApiRequestBuilder): Promise<boolean> {
  const row = getCSVRow(rows, rowNum);

  if (!row) {
    log('❌', `Row ${rowNum} not found (total rows: ${getCSVRowCount(rows)})`);
    return false;
  }

  const request = buildRequest(row, requestBuilder);

  if (!request) {
    log('❌', `Failed to build request for row ${rowNum}`);
    return false;
  }

  console.log('\n' + '='.repeat(70));
  logRequest(rowNum, request);

  try {
    const response = await executeRequest(request);
    logResponse(response);

    if (isSuccessResponse(response)) {
      log('✅', `Row ${rowNum} completed successfully`);
      return true;
    } else {
      log('❌', `Row ${rowNum} failed with status ${response.status}`);
      console.log('   Error:', getErrorMessage(response));
      return false;
    }
  } catch (error) {
    log('❌', `Row ${rowNum} error: ${error instanceof Error ? error.message : String(error)}`);
    if (error instanceof Error && error.message.includes('JSON')) {
      console.log('   Tip: Request body contains schema description, not JSON payload');
    }
    return false;
  }
}

/**
 * Main function
 */
async function main() {
  console.log('');
  log('🚀', 'API Row Executor');
  console.log('='.repeat(70));

  // Load environment and configuration
  loadEnv();
  log('✅', 'Environment loaded from .env.uat');

  const config = loadConfig();
  log('✅', 'Configuration loaded');

  // Create centralized request builder (single source of truth for request construction)
  const requestBuilderConfig: RequestBuilderConfig = {
    baseUrl: config.api.baseUrl,
    basicAuth: config.api.basicAuth,
    headers: config.headers,
  };
  const requestBuilder = new ApiRequestBuilder(requestBuilderConfig);

  // Get rows to execute and feature folder
  const args = process.argv.slice(2);

  if (args.length === 0) {
    log('❌', 'Feature name required. Usage: npx tsx src/execute-row.ts <feature> [row] [row2...]');
    process.exit(1);
  }

  const featureName = args[0];
  const rowArgs = args.slice(1);
  let rowsToExecute: number[] = [];

  if (rowArgs.length === 0) {
    log('📋', `No rows specified - executing all rows for feature ${featureName}`);
  } else {
    rowsToExecute = rowArgs
      .map((arg) => parseInt(arg, 10))
      .filter((num) => !isNaN(num) && num > 0);

    if (rowsToExecute.length === 0) {
      log('❌', 'Invalid row numbers provided');
      process.exit(1);
    }

    log('📋', `Executing rows: ${rowsToExecute.join(', ')} for feature ${featureName}`);
  }

  const csvFolder = `intermediate/${featureName}`;

  // Read CSV file
  let rows: CsvRow[];
  try {
    // Try api.csv first, then ui.csv
    try {
      rows = readCSVFile('api.csv', csvFolder);
      log('📖', `Loaded ${csvFolder}/api.csv (${rows.length} rows)`);
    } catch {
      rows = readCSVFile('ui.csv', csvFolder);
      log('📖', `Loaded ${csvFolder}/ui.csv (${rows.length} rows)`);
    }
  } catch (error) {
    log('❌', `Failed to load CSV from ${csvFolder}: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }

  // Determine which rows to execute
  if (rowsToExecute.length === 0) {
    rowsToExecute = Array.from({ length: rows.length }, (_, i) => i + 1);
  }

  // Execute rows
  const results: { row: number; success: boolean }[] = [];

  for (const rowNum of rowsToExecute) {
    const success = await executeRow(rowNum, rows, requestBuilder);
    results.push({ row: rowNum, success });
  }

  // Summary
  console.log('\n' + '='.repeat(70));
  log('📊', 'Summary');
  const successful = results.filter((r) => r.success).length;
  const total = results.length;
  const emoji = successful === total ? '✅' : '⚠️ ';
  log(emoji, `${successful}/${total} rows executed successfully`);

  if (successful < total) {
    const failed = results.filter((r) => !r.success).map((r) => r.row);
    console.log(`   Failed rows: ${failed.join(', ')}`);
  }

  console.log('');

  process.exit(successful === total ? 0 : 1);
}

// Run main
main().catch((error) => {
  log('❌', `Unexpected error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
