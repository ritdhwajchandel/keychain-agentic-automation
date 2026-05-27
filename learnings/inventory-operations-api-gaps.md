# Inventory Operations API Extraction - Gaps and Observations

## High-Impact Gaps

### 1. Cross-Module API Accessibility (Confidence Impact: -8%)
**Gap**: Unclear if purchasing (PO), production (work orders), and sales (sales orders) APIs are accessible from the inventory context or require separate authentication/authorization.

**Why It Matters**:
- INV-014 through INV-017 scenarios require PO API access
- INV-018 and INV-033 require work order API access
- INV-019 requires sales order API access
- If these services require different headers or tokens, intake/outtake forms will fail

**Observed in Feature**:
- Feature steps assume PO selection dropdown "just works" (W-17, W-19)
- No mention of cross-service coordination or fallback behavior
- No validation error messages if PO service is down

**Suggestion**: 
Document in find-api.md whether cross-module APIs use same authentication context or if header translation is needed. Add fixture setup to verify accessibility before scenario execution.

---

### 2. File Upload Handling Not Specified (Confidence Impact: -12%)
**Gap**: Bulk intake file upload endpoints (`POST /inventory/intake/bulk`, `POST /inventory/intake/bulk/validate`) exist in API extraction but:
- Request body shows `"file": File (.xlsx)` but exact multipart/form-data format unclear
- No chunk size limits, timeout handling, or progress webhook specified
- File validation endpoint may be part of upload flow or separate step

**Why It Matters**:
- Playwright test will fail if it sends file in wrong format
- Large file handling (>10MB) may timeout if not handled correctly
- UI stepper (INV-008) shows "Review Data" step but unclear if that's a separate API call or part of bulk upload response

**Observed in Feature**:
- INV-007: "When I click the Download Template button, Then an Excel template downloads" — response must include file binary or download URL
- INV-008: "all rows from the uploaded file are displayed for review" — unclear if GET /inventory/intake/bulk/{uploadId} returns rows or if there's a separate validation endpoint
- INV-009: Drag-drop handling suggests browser-level interception, not just API call

**Suggestion**:
Verify with backend: Is file validation part of POST /inventory/intake/bulk response, or separate call to POST /inventory/intake/bulk/validate? Add response examples to api-docs.json showing file structure expectations.

---

### 3. Lot Selection Strategy Not Fully Captured (Confidence Impact: -15%)
**Gap**: Scenarios INV-034 (FEFO) and INV-035 (On Hold exclusion) require facility-level lot selection strategy, but:
- `GET /facilities/{facilityId}/lot-selection-strategy` may not exist (confidence 75%)
- Unclear if strategy is cached or fetched per outtake
- "FEFO lot closest to expiry presented first" (INV-034) suggests UI-side sorting, not API-side filtering
- No endpoint documented for updating lot selection strategy (is it admin-only?)

**Why It Matters**:
- If strategy isn't retrieved, lot ordering will be wrong, failing INV-034
- If strategy is cached, facility config changes won't reflect in real-time tests
- If On Hold lots are filtered server-side vs client-side (INV-035), it affects test data setup

**Observed in Feature**:
- INV-034: "When the Manufacturer opens an outtake for that item, Then the lot closest to its expiry date is presented first"
  - This is passive voice (no API call mentioned), but must trigger a sort or filter somewhere
- INV-035: "Then the On Hold lot is not available for selection"
  - Could be filtered by `/inventory/lots?status=!ON_HOLD` in GET call, or UI-side filtering

**Suggestion**:
Clarify with product: Is lot selection strategy:
1. Stored per facility (via separate config API)?
2. Hard-coded in outtake service (API always returns FEFO sorted)?
3. UI-side filtering applied to GET /inventory/lots response?

Document the actual behavior before test implementation.

---

### 4. Pagination Assumptions Not Explicit (Confidence Impact: -5%)
**Gap**: Multiple endpoints return paged responses (GET /inventory/stock, GET /inventory/items, GET /inventory/transactions) but:
- Scenarios don't mention pagination explicitly
- "At least 3 items exist" (G-03) doesn't guarantee they're on first page
- "More than one page of logs exists" (G-27) creates test data dependency but no pagination step in feature

**Why It Matters**:
- If stock list shows 25 items per page and test creates 100 items, assertions on "all items visible" will fail
- Transaction log pagination (INV-027) requires actual multi-page data but test may not handle page navigation

**Observed in Feature**:
- INV-001: "When I click each tab in the following list, Then each tab shows only items of the corresponding type; And the "All" tab shows every item"
  - "every item" assumes pagination is invisible (infinite scroll or auto-load)
- INV-027: "When I click page 2, then a later page, and use Previous and Next navigation"
  - First mention of pagination UI controls in entire feature
  - No earlier scenarios mention page navigation, so UI must hide pagination by default or use infinite scroll for INV-001 through INV-026

**Suggestion**:
Document UI pagination strategy in find-ui.md: Does stock list use infinite scroll, traditional paging, or both? If infinite scroll, ensure test data volume doesn't trigger performance issues.

---

### 5. Validation Error Messages Not Captured (Confidence Impact: -10%)
**Gap**: Scenarios INV-028 through INV-031 describe validation behaviors but API responses aren't detailed:
- ValidationResponse schema shows generic `{valid: boolean; errors?: [{field: string; message: string}]}` format
- Actual error messages from API not documented
- Confidence score 80% because we're guessing the error response structure

**Why It Matters**:
- Test assertions depend on exact error messages ("Item is required", not just error presence)
- Localization: Are error messages hardcoded English or localized?
- Error codes: Do we assert on `errorCode` field or `message` text?

**Observed in Feature**:
- INV-028: "Then validation errors are shown on all required fields" + table of field names
  - Feature doesn't say what error *message* appears
- INV-029: "Then a validation error is shown indicating Rejection Reason is required when Action is Reject"
  - Specific error message expected, but not captured in API schema

**Suggestion**:
Add error response examples to api-docs.json for each form submission endpoint. Include actual error messages returned by backend for each validation rule.

---

### 6. Lot Split Details Incomplete (Confidence Impact: -20%)
**Gap**: Scenarios INV-012 and INV-019 describe lot splitting but API details are sparse:
- `POST /inventory/lots/validate-split` and `POST /inventory/lots/optimize-split` added speculatively (confidence 72-75%)
- No indication of whether split is real operation or UI preview
- Request body guessed from common patterns, not from actual API docs

**Why It Matters**:
- If lot split is UI-side (no API call), the step definitions don't need these endpoints
- If split requires separate validation AND submission endpoints, test flow is more complex
- "Split lot into sub-lots and each sub-lot can be assigned separate storage location" (INV-012) suggests nested API structure not captured

**Observed in Feature**:
- INV-012: "When I click 'Split Lot', Then the lot is split into sub-lots"
  - Could trigger: (1) UI dialog, (2) API preview call, (3) API submission, or (4) inline form update
- INV-019: "When I set Pull Quantity to 5 on one lot and submit, Then the outtake is submitted"
  - Lot selection is part of outtake submission, so split validation happens inline, not separately

**Suggestion**:
Verify: Is lot splitting a separate workflow (dialog + preview + confirm) or part of intake/outtake form submission? If separate, request actual API endpoint paths and request/response schemas.

---

### 7. Attachment/Document Handling Not Specified (Confidence Impact: -8%)
**Gap**: Multiple scenarios reference file attachments but storage/retrieval not documented:
- INV-010: "When I click 'Attach File' at the top right of Intake Details and upload a valid file"
- INV-012: Allergen and lot split forms support attachments
- INV-021-023: Lot adjustment form supports attachments

No API endpoints documented for file attachment lifecycle (upload, retrieve, delete).

**Why It Matters**:
- Attachments might use separate S3/cloud storage service, not inventory API
- File retrieval may require authentication/presigned URL
- Test cleanup might not delete attached files, leaving orphans

**Observed in Feature**:
- INV-010: "Then the file is attached and shown in the form" — no mention of persistence or server storage
- INV-021: "When I click 'Upload File' under Attachments and upload a document, Then the file is attached to the lot"

**Suggestion**:
Document file attachment strategy: 
1. Are attachments stored as file IDs in request body, or uploaded separately then referenced?
2. What file types/sizes are accepted?
3. How are attachments retrieved for audit logs?

---

## Low-Risk Observations

### Enum Consistency
All item type references in feature match API enum (RAW_MATERIAL, PACKAGING, FINISHED_GOODS, SUPPLIES, PACKAGING_COMPONENT) once translated from title case. No gaps, but mapping table in builders will prevent translation bugs.

### Header Requirements
All endpoints consistently require same 4 headers (X-User-Id, X-Website, X-Type-Id, X-Request-Id), suggesting middleware pattern. Low risk because test fixture can inject globally.

### Response Field Definitions
Stock page displays 25 columns (INV-001) but API response field mapping unclear. No confidence impact because column rendering is UI concern, but suggests response may include extra fields not displayed.

---

## Recommended Documentation Updates

### Priority 1 (High - blocks implementation)
1. Verify 27 API endpoints exist in OpenAPI spec
2. Specify cross-module API authentication/authorization
3. Document file upload request/response format
4. Clarify lot selection strategy retrieval mechanism

### Priority 2 (Medium - affects confidence scores)
1. Add validation error message examples
2. Document lot split workflow (UI vs API)
3. Specify file attachment storage strategy
4. Clarify pagination defaults and limits

### Priority 3 (Low - improves robustness)
1. Create enum-to-domain-language mapping table
2. Document expected timeout/retry behavior
3. Add response examples to api-docs.json
4. Specify error code references

---

## Files Updated
- Created: `learnings/inventory-operations-api-gaps.md` (this file)
- Modified: `intermediate/inventory-operations/api.csv` (32 rows, 27 endpoints)
- Modified: `intermediate/inventory-operations/logs/step-change.md` (documentation of REDO)
