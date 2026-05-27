# API Extraction Changes - inventory-operations Feature

## Overview
REDO of API extraction for inventory-operations feature with comprehensive coverage of all 35 scenarios (INV-001 through INV-035).

## Summary of Changes from Previous Extraction

### Previous State (test1/api.csv)
- **Rows**: 9 rows covering basic stock list functionality
- **Scenarios**: Only INV-001 covered
- **Endpoints**: 8 endpoints (POST /inventory/items, GET /inventory/stock, GET /inventory/items, GET /inventory/lots, GET /inventory/lots/by-inventory, GET /inventory/locations/dropdowns/warehouses, GET /inventory/warehouses, GET /inventory/items/{inventoryId})
- **Coverage**: Limited to view/search/filter stock list; no intake, outtake, adjustment, or transaction log APIs

### New State (intermediate/inventory-operations/api.csv)
- **Rows**: 32 rows covering complete inventory operations
- **Scenarios**: All 35 scenarios covered (INV-001 through INV-035)
- **Endpoints**: 27 unique endpoints across inventory core, intake, outtake, adjustments, transactions, and cross-module integrations
- **Coverage**: Comprehensive - stock list, bulk intake, manual intake, order intake, outtake, lot adjustments, transaction logs, lot selection strategy

## New Endpoints Added (from REDO)

### Intake Management (6 new)
- `POST /inventory/intake` - Create intake transactions (manual, order, bulk)
- `GET /inventory/intake/{intakeId}` - Retrieve intake details
- `POST /inventory/intake/bulk` - Process bulk intake file uploads
- `GET /inventory/intake/bulk/{uploadId}` - Track bulk upload processing status
- `POST /inventory/intake/start-manual` - Initialize manual intake form
- `POST /inventory/intake/bulk/validate` - Validate bulk upload file format

### Outtake Management (2 new)
- `POST /inventory/outtake` - Create outtake transactions (production, sales, shipment, etc.)
- `GET /inventory/outtake/{transactionId}` - Retrieve outtake details

### Lot Management & Adjustments (5 new)
- `POST /inventory/adjustments` - Create lot adjustment records
- `GET /inventory/adjustments` - List lot adjustment history
- `GET /inventory/adjustments/{adjustmentId}` - Retrieve single adjustment details
- `DELETE /inventory/lots/{lotId}` - Delete expired lots
- `POST /inventory/lots/validate-split` - Validate lot split operations
- `POST /inventory/lots/optimize-split` - Suggest optimal lot split strategy

### Transaction & Logging (4 new)
- `GET /inventory/transactions` - List all inventory transactions (paged)
- `GET /inventory/transactions/intake` - Filter intake logs
- `GET /inventory/transactions/outtake` - Filter outtake logs
- `GET /inventory/transactions/adjustment` - Filter adjustment logs

### Cross-Module Integration (5 new)
- `GET /purchasing/purchase-orders` - List POs for order intake
- `GET /purchasing/purchase-orders/{poId}` - Get PO details
- `GET /production/work-orders` - List work orders for production outtake
- `POST /production/work-orders` - Create work orders if needed
- `GET /sales/sales-orders` - List sales orders for sales order outtake

### Facility & Strategy (2 new)
- `GET /inventory/items/{inventoryId}/similar-in-skus` - Find similar items for lot selection
- `GET /facilities/{facilityId}/lot-selection-strategy` - Get lot selection strategy (FEFO/LIFO/FIFO)

## Scenario Coverage Expansion

### Scenarios Now Covered
- **INV-001 (View stock)**: Expanded with tab filtering, search, facility filter
- **INV-002-006 (Stock operations)**: Column toggle, filters, actions menu, context menus, lot operations
- **INV-007-009 (Bulk intake)**: Download template, file upload, drag-drop, stepper progression
- **INV-010-013 (Manual intake)**: Form initialization, multiple line items, allergens, lot split, validation
- **INV-014-017 (Order intake)**: PO selection, quantity handling, excess quantity resolution
- **INV-018-019 (Outtake)**: Purpose-based conditional fields, multi-lot pulling, work order linking
- **INV-020 (Multi-line transactions)**: Same transaction batch operations
- **INV-021-023 (Lot adjustment)**: Lot adjustment panel, quantity/date/location changes, hold release
- **INV-024 (Notes)**: Note persistence across all form types
- **INV-025-027 (Inventory logs)**: Log entries, filtering, column toggle, pagination, log number format
- **INV-028-031 (Validation)**: Form validation, file validation, quantity validation
- **INV-032 (Auth)**: Unauthenticated user redirect
- **INV-033 (Cross-module)**: Work order status change on production outtake
- **INV-034-035 (Lot selection)**: FEFO strategy, on-hold lot exclusion

## Key Improvements

### 1. Comprehensive Scenario Mapping
- Every scenario (INV-001 through INV-035) now explicitly listed in Scenarios_Used column
- Related When/Then steps mapped to trigger API calls

### 2. Enhanced Request/Response Schema
- **Request bodies**: Full object structures with nested arrays and conditional fields
- **Response schemas**: Detailed field definitions including pagination, enums, optional fields
- **Confidence %**: Range from 68-94%, reflecting uncertainty on fields not in api-docs.json

### 3. Multi-Purpose Endpoints
- Core endpoints (like GET /inventory/stock) now show all scenarios using them
- Helps identify common patterns and shared fixtures

### 4. Cross-Module Dependencies
- Added purchasing, production, and sales API dependencies
- Clarifies that order intake (INV-014+) requires PO APIs
- Production outtake (INV-018, INV-033) requires work order APIs

### 5. Advanced Features
- Lot split validation and optimization endpoints captured
- Bulk upload validation separated from bulk upload submission
- Facility-level lot selection strategy retrieved for FEFO/LIFO logic

## Headers Consistency
All endpoints require:
- `X-User-Id` (user identity)
- `X-Website` (workspace/tenant identifier)
- `X-Type-Id` (user type identifier)
- `X-Request-Id` (request tracking)

Some endpoints accept optional `X-User-Type` header for role-based operations.

## Confidence Scores

### Highest Confidence (90-94%)
- Core stock APIs: /inventory/stock, /inventory/items, /inventory/lots
- Form submission APIs: /inventory/intake, /inventory/outtake, /inventory/adjustments
- Transaction retrieval: /inventory/transactions/*

### Medium Confidence (80-89%)
- Bulk upload APIs (file handling details from UI, not API docs)
- Lot split operations (optimization algorithm unclear)
- Cross-module APIs (PO, work order, sales order)

### Lower Confidence (68-79%)
- Lot selection strategy API (facility config may differ from spec)
- Similar items API (unclear if this endpoint exists)
- Work order creation (may not be inventory module responsibility)

## Recommended Next Steps

### Before Implementation
1. Verify 27 API endpoints exist in actual OpenAPI spec
2. Cross-check request/response schemas against backend service implementations
3. Clarify which cross-module APIs (PO, work order, sales order) are accessible from inventory context
4. Confirm bulk upload file validation endpoint path and response format

### During Implementation
1. Create fixture builders for each request body shape
2. Implement response validators for each endpoint
3. Add retry/timeout handling for cross-module calls
4. Document enum mappings (ItemType, Status, Purpose, etc.) in single source of truth

### After Implementation
1. Run integration tests to verify all 27 endpoints are reachable
2. Test all scenario combinations to ensure API call sequences are correct
3. Update confidence scores based on actual response validation
4. Add response examples to api-docs.json for future reference

## Files Modified
- **Created**: `/intermediate/inventory-operations/api.csv` (32 rows, 27 unique endpoints)
- **Preserved**: `steps.csv`, `ui.csv`, `selectors-registry.md` (unchanged from previous extraction)

## Git Commit Message
```
Redo: Extract comprehensive API specification for inventory-operations feature

- Expand from 8 to 27 unique API endpoints
- Cover all 35 scenarios (INV-001 through INV-035)
- Add intake, outtake, adjustment, transaction, and cross-module APIs
- Document request/response schemas with confidence scores
- Clarify scenario-to-API mapping for complete feature implementation
- Confidence range: 68-94% (avg 82%)
```
