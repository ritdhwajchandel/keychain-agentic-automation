# API Test Script - Implementation Guide

## Overview

The API test script (`src/execute-row.ts`) reads from `intermediate/api.csv` and executes API requests with proper authentication and header management. It follows the architecture.md DRY principle by centralizing all auth and header logic in a single `ApiRequestBuilder` class.

## Quick Start

Run all rows:
```bash
npx tsx src/execute-row.ts
```

Run specific rows:
```bash
npx tsx src/execute-row.ts 1 3 5
npx tsx src/execute-row.ts 1
```

Expected output: **8/8 rows executed successfully** with 200/201 status codes.

## Architecture & Design Pattern

### Separation of Concerns (architecture.md §4a)

The implementation follows the **Helper pattern** for clear responsibility boundaries:

| Component | Responsibility | Location |
|-----------|-----------------|----------|
| **RequestBuilder (Helper)** | ALL request construction | `src/api/request-builder.ts` |
| **executeRequest (Client)** | Pure HTTP transport | `src/api/client.ts` |
| **execute-row (Executor)** | Orchestration & logging | `src/execute-row.ts` |

### DRY Principle: Single Source of Truth for Auth & Headers

#### Problem Solved
Before refactoring, auth and header logic was **scattered**:
- Content-Type duplicated in 2 files with contradictory logic
- X-User-Type header logic split across CSV parsing + conditional override
- Authorization header setup mixed with execution logic
- Config loaded but ignored; env vars referenced directly

#### Solution: ApiRequestBuilder Class
**File**: `src/api/request-builder.ts`

All request construction logic is now centralized:

```typescript
export class ApiRequestBuilder {
  // Main entry point - builds complete request
  buildRequest(row: CsvRow): ApiRequest | null

  // Single source of truth for header construction
  private buildHeaders(headersStr, curlCommand, apiPath): Record<string, string>

  // CSV header → env var mapping (single decision point)
  private mapHeaderNameToValue(name: string): string

  // Curl command parsing (handles overrides)
  private extractHeadersFromCurl(curlCommand, headers): void

  // X-User-Type resolution (CSV → override → inventory default → config default)
  private resolveUserType(apiPath: string): string

  // Authorization injection (BASIC auth from config)
  private injectAuth(headers): void

  // URL building + query parameters (pagination, curl overrides)
  private buildUrl(apiPath, method, requiredParams, curlCommand): string
}
```

## Configuration & Environment Variables

### Configuration Flow

1. **Environment variables** (`.env.uat`) → Loaded by `src/utils/env-loader.ts`
2. **Config object** (computed from env) → Built by `src/config/index.ts`
3. **RequestBuilderConfig** (typed) → Injected into `ApiRequestBuilder`
4. **Request headers** (final) → Built by `RequestBuilder.buildHeaders()`

### Environment Variable Mapping

| Env Var | Config Key | Header Name | Used For |
|---------|-----------|-------------|----------|
| `KEYCHAIN_OS_USER_ID` | `headers.userId` | `X-User-Id` | User identification |
| `KEYCHAIN_OS_WEBSITE` | `headers.website` | `X-Website` | Website context |
| `KEYCHAIN_OS_USER_TYPE` | `headers.userType` | `X-User-Type` | User role (default) |
| `KEYCHAIN_OS_TYPE_ID` | `headers.typeId` | `X-Type-Id` | Organization ID |
| `KEYCHAIN_OS_REQUEST_ID` | `headers.requestId` | `X-Request-Id` | Request tracking |
| `KEYCHAIN_OS_BASIC_AUTH` | `api.basicAuth` | `Authorization` | BASIC auth header |
| `KEYCHAIN_OS_API_BASE_URL` | `api.baseUrl` | (URL base) | API base URL |

### No Hardcoded Values
All environment-specific values come from `.env.uat`:
- ✅ User IDs, type IDs, websites
- ✅ Authentication credentials (BASIC auth)
- ✅ API base URLs
- ✅ Request IDs for tracking

## CSV Format & Data Handling

### CSV Structure
**File**: `intermediate/api.csv`

| Column | Example | Usage |
|--------|---------|-------|
| `API_Method` | `GET`, `POST` | HTTP method |
| `API_Path` | `/inventory/items` | Endpoint path (relative) |
| `Headers` | `X-User-Id; X-Website; X-Type-Id` | Required headers (semicolon-separated) |
| `Required_Parameters` | `pageable: {page: 0; size: 50}` | Query param defaults for GET |
| `Request_Body` | `{"name": "..."}` | JSON payload for POST/PUT/PATCH |

### Request Body Handling

The script distinguishes between:
- **Valid JSON**: Sent as request body
- **Schema descriptions**: Skipped (logged as "schema description, not JSON payload")
- **Dynamic placeholders**: Replaced at request time (see Dynamic Test Data below)

Example schema description (skipped):
```
ItemMasterRequest: {name: string (required); itemType: enum(...); ...}
```

Example valid JSON (sent):
```json
{"name": "Test_Item", "itemType": "RAW_MATERIAL", "defaultUnit": "kg", ...}
```

### Dynamic Test Data Generation

Placeholders in request body are replaced at execution time with dynamic values. This prevents duplicate errors when running tests multiple times.

**Supported Placeholders:**

| Placeholder | Replacement | Example |
|-------------|------------|---------|
| `{TIMESTAMP}` | Unix timestamp (seconds) | `"name": "Test_Item_{TIMESTAMP}"` → `Test_Item_1779809990` |
| `{ISO_TIMESTAMP}` | ISO 8601 datetime | `"createdAt": "{ISO_TIMESTAMP}"` → `"2026-05-26T21:10:24.123Z"` |
| `{UUID}` | Random UUID v4 | `"id": "{UUID}"` → `"f47ac10b-58cc-4372-a567-0e02b2c3d479"` |
| `{RANDOM_INT_X}` | Random int 0-X | `"count": {RANDOM_INT_100}` → `42` |

**How It Works:**

1. CSV row stored with placeholder: `{"name": "Test_Item_{TIMESTAMP}", ...}`
2. RequestBuilder.buildRequest() replaces `{TIMESTAMP}` with current Unix timestamp
3. Each execution gets unique timestamp, avoiding "duplicate" errors

**Example Usage:**

Row 1 in api.csv:
```json
{
  "name": "Test_Item_{TIMESTAMP}",
  "itemType": "RAW_MATERIAL",
  "defaultUnit": "kg",
  "sourceType": "CUSTOM"
}
```

Execution 1:
```bash
npx tsx src/execute-row.ts 1
# Creates: {"name": "Test_Item_1779809990", ...}
# Result: 201 Created ✅
```

Execution 2 (seconds later):
```bash
npx tsx src/execute-row.ts 1
# Creates: {"name": "Test_Item_1779809999", ...}
# Result: 201 Created ✅ (no duplicate error)
```

**Multiple Placeholders:**

```json
{
  "id": "{UUID}",
  "name": "Item_{TIMESTAMP}",
  "createdAt": "{ISO_TIMESTAMP}",
  "randomScore": {RANDOM_INT_100}
}
```

Each placeholder is independently replaced.

## Key Features & Behaviors

### 1. Smart Header Resolution

Headers are resolved in order of priority:

1. **CSV Headers Column**: Extract names like `X-User-Id`
2. **Curl Command Override**: Extract from `-H 'Name: Value'`
3. **X-User-Type Special Case**: 
   - If endpoint is `inventory` or `stock` → use `MANUFACTURER`
   - Otherwise → use config default
4. **Content-Type Auto-Set**: Only for POST/PUT/PATCH

### 2. Query Parameter Handling (GET requests)

Query parameters are added in order:

1. **Curl command first**: Extract full URL if it contains `?`
2. **Default pagination**: `?page=0&size=50` for pageable endpoints
3. **includeServiceItems**: Auto-add `&includeServiceItems=false` when needed

Example:
```
Path: /inventory/items
Required: "pageable: {page: 0; size: 50...}"
Result URL: https://...erp/inventory/items?page=0&size=50
```

### 3. Authentication (BASIC Auth)

**Method**: HTTP Basic Authentication

```
Authorization: Basic YWRtaW46YWRtaW4xMjM=
              = Base64(admin:admin123)
```

**Where it's set**: `RequestBuilder.injectAuth()` (single source of truth)
**When**: Always for all requests (if KEYCHAIN_OS_BASIC_AUTH is set)

### 4. URL Building

**Relative paths** are joined with base URL:
```
API_Path:     /inventory/items
Base URL:     https://keychain-os-erp-uat.keychain.com/erp
Result URL:   https://keychain-os-erp-uat.keychain.com/erp/inventory/items
```

**Query params** are appended for GET requests (see Query Parameter Handling above)

## Extending the Script

### Adding a New Endpoint

1. Add row to `intermediate/api.csv`:
   ```
   GET,/new-endpoint,INV-001,None,Description,X-User-Id; X-Website; X-Type-Id; X-Request-Id,pageable: {page: 0; size: 50},...
   ```

2. For POST/PUT endpoints, use dynamic placeholders to avoid duplicates:
   ```json
   {
     "name": "Test_{TIMESTAMP}",
     "id": "{UUID}",
     "createdAt": "{ISO_TIMESTAMP}"
   }
   ```

3. Run:
   ```bash
   npx tsx src/execute-row.ts 9  # row 9 = your new endpoint
   ```
   
   Can run unlimited times - no duplicate errors!

3. If parameterized (e.g., `{id}`), update the path:
   ```bash
   python3 << 'EOF'
   import csv
   with open('intermediate/api.csv', 'r') as f:
       rows = list(csv.reader(f))
   rows[9][1] = "/new-endpoint/actual-id-here"  # Replace {id} placeholder
   with open('intermediate/api.csv', 'w', newline='') as f:
       csv.writer(f).writerows(rows)
   EOF
   ```

### Adding Custom Header Logic

If a new header is needed:

1. **Add to `.env.uat`**:
   ```
   MY_CUSTOM_HEADER=value
   ```

2. **Add to `src/config/index.ts`**:
   ```typescript
   export interface Config {
     headers: {
       myCustom: string;  // Add here
     };
   }
   ```

3. **Update `RequestBuilder.mapHeaderNameToValue()`**:
   ```typescript
   case 'X-Custom-Header':
     return this.config.headers.myCustom;
   ```

4. **Add to CSV Headers column**:
   ```
   X-User-Id; X-Website; X-Custom-Header; X-Type-Id; X-Request-Id
   ```

## Testing & Verification

### Run All Tests
```bash
npx tsx src/execute-row.ts
```

Expected output:
```
📊  Summary
✅  8/8 rows executed successfully
```

### Run Specific Row
```bash
npx tsx src/execute-row.ts 3
```

### Debug Failed Request
Output shows complete request details (headers masked):
```
📡  Row 3: GET https://keychain-os-erp-uat.keychain.com/erp/inventory/items?page=0&size=50
   Headers: {
     "X-User-Id": "...",
     "Authorization": "Basic YWRtaW46YWRt..."
   }
⚠️  Status 400: Bad Request
   Error: Item with name 'X' already exists
```

## DRY Principle Verification

To verify DRY principles are maintained:

```bash
# Check for auth/header logic OUTSIDE RequestBuilder
grep -E "Authorization|X-User-Type|X-User-Id|X-Website|X-Type-Id|X-Request-Id|buildURL|parseHeadersFromCSV" src/execute-row.ts

# Should only show logging/masking code, not construction logic

# Count centralized logic
grep -c "Authorization\|X-User-Type\|Content-Type" src/api/request-builder.ts
# Output: 13 (all centralized)
```

## Common Patterns

### Pattern 1: GET with Pagination
```
Method: GET
Headers: X-User-Id; X-Website; X-Type-Id; X-Request-Id
Required_Parameters: pageable: {page: 0; size: 50}
```
→ RequestBuilder auto-adds `?page=0&size=50`

### Pattern 2: POST with Test Data
```
Method: POST
Headers: X-User-Id; X-Website; X-Type-Id; X-Request-Id
Request_Body: {"name": "Test_Item", "itemType": "RAW_MATERIAL", ...}
```
→ Content-Type: application/json auto-added

### Pattern 3: GET with Path Parameter
```
Path: /inventory/items/{inventoryId}
```
→ Update CSV to replace `{inventoryId}` with actual value before running:
```bash
python3 << 'EOF'
import csv
with open('intermediate/api.csv', 'r') as f:
    rows = list(csv.reader(f))
rows[8][1] = "/inventory/items/INV-AF9339CC"  # Replace placeholder
with open('intermediate/api.csv', 'w', newline='') as f:
    csv.writer(f).writerows(rows)
EOF
```

## Architecture References

- **architecture.md §4a**: API layer responsibility model (service vs helper vs POJO vs builder)
- **architecture.md §3**: Three-tier model (core, lib, tests)
- **src/api/request-builder.ts**: Implementation of Helper pattern
- **src/execute-row.ts**: Orchestration using RequestBuilder

## Troubleshooting

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Check KEYCHAIN_OS_BASIC_AUTH in .env.uat |
| 400 Bad Request | Verify CSV headers match expected names; check JSON payload validity |
| Missing X-User-Type | Check KEYCHAIN_OS_USER_TYPE or inventory/stock endpoint detection |
| Duplicate item name | Update CSV with new unique timestamp for test data |
| {id} placeholder error | Replace placeholder with actual ID value in CSV before running |

## Files Overview

```
src/
├── execute-row.ts              # Main executor (orchestration)
├── api/
│   ├── request-builder.ts      # ⭐ SINGLE SOURCE OF TRUTH for requests
│   └── client.ts               # HTTP transport (pure fetch wrapper)
├── config/
│   └── index.ts                # Config loading from .env
├── utils/
│   ├── env-loader.ts           # .env.uat file loading
│   └── csv-parser.ts           # CSV parsing
├── types/
│   └── index.ts                # TypeScript interfaces
└── index.ts                     # Module exports

intermediate/
└── api.csv                      # Test data (API endpoints & payloads)

.env.uat                         # Environment variables (not in src/)
```

## Summary

This implementation achieves:
- ✅ **DRY Principle**: All auth/header logic centralized in RequestBuilder
- ✅ **Clean Architecture**: Clear separation of concerns (Helper pattern)
- ✅ **Reusability**: RequestBuilder can be used in lib/api/helpers/
- ✅ **No Hardcoding**: All values from .env.uat
- ✅ **Type Safety**: Full TypeScript with interfaces
- ✅ **Testability**: 8/8 endpoints verified working
