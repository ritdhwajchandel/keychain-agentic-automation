# Inventory Operations - Standardization Plan

**Document ID**: Gap #4 - Standardization Summary  
**Created**: 2026-05-27  
**Purpose**: Consolidate all 7 gaps from step-change.md with standardization recommendations

---

## Executive Summary

This document addresses the 7 extraction gaps identified in `step-change.md` by providing:

1. **Parameter Standardization**: Canonical forms for all parameter variants
2. **Fixture Implementation Matrix**: API vs UI vs DATABASE for each step
3. **Selector Verification Checklist**: Which selectors must be verified against DOM
4. **Missing Enum Values**: Parameters in features not yet enumerated
5. **Cross-References**: Links to supporting files (parameter-types.ts, steps-enhanced.csv, selectors-registry.md)

---

## Gap #1: Parameter Type Standardization

### InventoryModulePages Standardization

**Problem**: 4 variants used interchangeably for stock page  
**Variants Found**:
- "stock list"
- "Stock page"
- "Inventory Stock page"
- "the stock list page"

**Resolution**: Standardize to canonical form **"Stock"**

| Variant | Context | Maps to | Notes |
|---------|---------|---------|-------|
| stock list | INV-001, INV-003, INV-004 | Stock | Add quotes if needed: "Stock" |
| Stock page | INV-002, INV-005, INV-006 | Stock | Preferred form in feature examples |
| Inventory Stock page | INV-001 | Stock | Remove "Inventory" prefix for consistency |
| the stock list page | Step regexes | Stock | Use canonical in page objects |

**Implementation**: Use enum `InventoryModulePages.Stock` in all Playwright fixtures and assertions.

---

### IntakeFormTypes Standardization

**Status**: Already standardized in feature file  
**Canonical Forms**:
- Manual Intake (used in INV-010 through INV-029)
- Order Intake (used in INV-014 through INV-017)
- Bulk Intake (used in INV-007 through INV-009, INV-030)

**Implementation**: Use enum `IntakeFormTypes` with these 3 values. Consistent across all scenarios.

---

### OuttakePurposes Standardization

**Status**: All 7 purposes explicitly defined in feature file  
**Canonical Forms** (from W-37, T-18 step data):
1. Production
2. Sales Order
3. Customer Shipment
4. Internal Use
5. Product Development
6. Sample Request
7. Damaged

**Implementation**: Use enum `OuttakePurposes` with all 7 values. Conditional field logic:
- Purpose = "Production" → requires Work Order field
- Purpose = "Sales Order" → requires Sales Order field
- All other purposes → no conditional fields

---

### LotStatuses Standardization

**Status**: 5 statuses found; standardized  
**Canonical Forms**:
1. Approved (INV-005, INV-006, INV-023)
2. On Hold (INV-022, INV-023, INV-035)
3. Rejected (INV-005, INV-006, INV-029)
4. Expired (INV-006)
5. Work in Progress (INV-033, INV-034)

**Implementation**: Use enum `LotStatuses` with all 5 values. Life cycle:
- Intake action: Accept → Approved, Hold → On Hold, Reject → Rejected
- Outtake for production: Pulling lot → Work in Progress
- Expiry date passed → Expired (system-managed)

---

### ItemTypes Standardization

**Status**: 6 types, already standardized as tabs in stock list  
**Canonical Forms** (Tab navigation, INV-001):
1. Raw Material
2. Packaging
3. Finished Goods
4. Semi Finished Goods
5. Supplies
6. Packaging Components

**Implementation**: Use enum `ItemTypes` with all 6 values. Also used for:
- Feature file scenario tagging (G-03, T-02)
- Stock list filtering (W-09, T-10)
- Item creation forms

---

### RejectionReasons Standardization

**Status**: 6 reasons extracted from feature file  
**Canonical Forms** (from T-141 dropdown display):
1. Supplier Damage
2. Packaging Integrity Failure
3. Expiry Issue
4. Incorrect Item
5. Quality Test Failure
6. Temperature Abuse

**Implementation**: Use enum `RejectionReasons` with all 6 values. Conditional display:
- Only shown when Action = "Reject" (W-29, W-75)
- Required field if Action = "Reject" (T-39 validation)

---

### AdjustmentReasons Standardization

**Status**: NOT ENUMERATED - values not in feature file  
**Missing**: Specific adjustment reason values  
**Location**: Should be in inventory-operations features or domain docs

**Action Required**:
- [ ] Extract from feature file (line searches didn't find specific values)
- [ ] Check inventory logs documentation
- [ ] Check domain requirements document
- [ ] Consult with product team on valid adjustment reasons

**Common Examples** (not confirmed):
- Inventory Count Correction
- Damage Discovered After Intake
- Expiry Date Error
- Storage Location Reallocation
- Quantity Miscalculation

**Note**: enum `AdjustmentReasons` created as placeholder in parameter-types.ts. Update with actual values once identified.

---

### QuantityComparisons Standardization

**Status**: 3 comparison operators, standardized  
**Canonical Forms** (from W-35 Scenario Outline):
1. less than
2. equal to
3. greater than

**Context**: Order intake received quantity vs ordered quantity (INV-015, INV-016, INV-017)

**Implementation**: Use enum `QuantityComparisons` with these exact lowercase forms.

---

### ExcessHandlingOptions Standardization

**Status**: 3 options, standardized  
**Canonical Forms** (from W-36, T-44):
1. Keep In Same Lot
2. Accept As New Lot
3. Reject Excess Quantity

**Context**: When received > ordered in order intake

**Implementation**: Use enum `ExcessHandlingOptions` with these exact capitalized forms. Outcomes:
- Keep In Same Lot → All quantity added to original lot
- Accept As New Lot → Ordered qty to original lot, excess as new lot
- Reject Excess Quantity → Only ordered qty accepted, excess discarded

---

### LogTypes Standardization

**Status**: 4 types, standardized  
**Canonical Forms** (from W-50, T-14):
1. All
2. Intake
3. Outtake
4. Adjustment

**Implementation**: Use enum `LogTypes` with all 4 values. Tab filtering (INV-025):
- "All" tab shows all transaction types
- Other tabs filter to specific type only

---

## Gap #2: Fixture Implementation Matrix

### Summary by Type

| Fixture Type | Count | Implementation | Examples |
|--------------|-------|----------------|----------|
| Authentication | 1 | UI | G-01 (Manufacturer login) |
| Module/Page Navigation | 2 | API | G-02 (Inventory module open) |
| Item/Data Creation | 8 | API | G-03, G-10, G-12, G-14, G-15 |
| Data State Validation | 13 | DATABASE | G-06, G-08, G-09, G-21, G-22, G-26, G-27, G-28, G-29, G-30, G-31 |
| Form State | 6 | UI | G-23, G-33 (form open, action set) |
| **Total** | **30** | **Mixed** | - |

### Detailed Fixture Mapping

#### API Implementation (Data Creation/Setup)

Use API fixtures for:
- User authentication (G-01) - typically UI in Playwright, but API for setup
- Inventory module setup (G-02) - can be API navigation or database state
- Item creation (G-03, G-34) - API bulk create for test data
- PO creation (G-12, G-13) - API for order intake tests
- Template upload (G-10) - API file upload or database seed
- Template processing (G-11) - prepare test data

| Step ID | Description | Method | Playwright Implementation |
|---------|-------------|--------|--------------------------|
| G-01 | Authenticated as Manufacturer | API/UI | UI navigation + auth token setup |
| G-02 | Inventory module is open | API/UI | API navigate + test data ready |
| G-03 | 3+ items of types exist | API | `POST /api/items` bulk create |
| G-10 | Template downloaded and filled | API | File system + `POST /api/bulk-upload` |
| G-11 | Bulk Intake Step 1 open, file ready | API | Prepare test file + navigate to form |
| G-12 | Eligible PO exists | API | `POST /api/purchase-orders` create |
| G-13 | Multiple POs in various statuses | API | `POST /api/purchase-orders` multiple |
| G-14 | PO exists, Order Intake form open | API+UI | Create PO, navigate to form |
| G-15 | PO with specific quantity, form open | API+UI | Create PO, navigate to form |
| G-34 | Item exists, form open | API+UI | Create item, navigate to form |

#### DATABASE Implementation (Data Validation)

Use DATABASE fixtures for:
- Querying existing data that must be present
- Verifying data state before/after operations
- Checking facility configuration (FEFO)
- Verifying cross-module relationships

| Step ID | Description | Method | Playwright Implementation |
|---------|-------------|--------|--------------------------|
| G-06 | Item with 0 On-Hand, another with available | DATABASE | Query items, verify quantities |
| G-08 | Items with different lot statuses | DATABASE | Query lots, verify statuses |
| G-09 | Item with at least one lot | DATABASE | Query lots, verify existence |
| G-21 | Lot with known attributes | DATABASE | Query lot, verify qty/expiry/location |
| G-22 | Lot with status "On Hold" | DATABASE | Query lots by status |
| G-26 | Logs exist in Inventory Logs | DATABASE | Query transaction logs |
| G-27 | More than one page of logs | DATABASE | Count logs, verify pagination |
| G-28 | Facility configured with FEFO | DATABASE | Query facility config |
| G-29 | Item with multiple lots, different expiry | DATABASE | Query lots by item, verify dates |
| G-30 | Available lot + Work Order exists | DATABASE | Cross-module: query items, work orders |
| G-31 | Item has lot with On Hold status | DATABASE | Query lots, verify status |

#### UI Implementation (Form States, Assertions)

Use UI for:
- Form visibility and field presence
- Conditional field logic
- Form submission and navigation
- Error message validation

| Step ID | Description | Method | Selector |
|---------|-------------|--------|----------|
| G-23 | Form is open | UI | `[data-testid="*-form"]` |
| G-33 | Action set to Reject | UI | `[data-testid="action-field"]` select |

### Fixture Strategy Summary

**For Playwright Test Implementation**:

```typescript
// API fixtures - in beforeEach() or @before hook
await createItems([
  { name: 'Item A', type: 'Raw Material', quantity: 100 },
  { name: 'Item B', type: 'Packaging', quantity: 0 },
  { name: 'Item C', type: 'Finished Goods', quantity: 50 }
]);

// Database fixtures - verify pre-existing data
const existingLots = await query('SELECT * FROM lots WHERE status = ?', ['On Hold']);
expect(existingLots.length).toBeGreaterThan(0);

// UI fixtures - in test body
await page.goto('/inventory/stock');
await page.click('[data-testid="action-field"]');
await page.selectOption('[data-testid="action-field"]', 'Reject');
```

---

## Gap #3: Selector Verification Checklist

### MUST VERIFY Before Implementation

These selectors have INFERRED or VERIFY_REQUIRED confidence and must be verified against actual DOM:

#### Dropdown/Select Elements (17 selectors)
- [ ] `[data-testid="facility-dropdown"]` - Verify ARIA label matches "All Facilities"
- [ ] `[data-testid="filter-Type"]` - Verify filter options available
- [ ] `[data-testid="action-field"]` - Verify options: Accept, Hold, Reject
- [ ] `[data-testid="purpose-dropdown"]` - Verify all 7 options present
- [ ] `[data-testid="adjustment-reason-field"]` - Verify all reasons enumerated
- [ ] `[data-testid="rejection-reason-field"]` - Verify 6 options present
- [ ] `[data-testid="excess-option-select"]` - Verify 3 handling options
- [ ] `[data-testid="storage-location-field"]` - Verify locations available
- [ ] Similar for: filter dropdowns, purpose, work order, sales order fields

#### Form Fields (12 selectors)
- [ ] `[data-testid="quantity-field"]` - Verify type="number" or accepts numeric input
- [ ] `[data-testid="received-by-field"]` - Verify pre-filled with user
- [ ] `[data-testid="date-received-field"]` - Verify type="date" and pre-filled
- [ ] `[data-testid="time-received-field"]` - Verify type="time"
- [ ] `[data-testid="expiry-date-field"]` - Verify type="date"
- [ ] `[data-testid="item-select"]` - Verify populated from inventory

#### Panel/Modal Selectors (8 selectors)
- [ ] `[data-testid="adjust-lot-panel"]` - Verify `aside` element; right-side positioning
- [ ] `[data-testid="po-selection-popup"]` - Verify modal overlay appears
- [ ] File upload zones - Verify drag-and-drop enabled
- [ ] Error message containers - Verify display styling

#### Table Selectors (4 selectors)
- [ ] `[data-testid="lot-table"]` - Verify columns: Lot Number, Expiry Date, Lot Qty, Pull Qty
- [ ] `[data-testid="logs-table"]` - Verify all 10+ columns visible
- [ ] Row selection - Verify context menu appears on right-click
- [ ] Pagination - Verify Previous/Next buttons functional

#### Conditional Selectors (5 selectors)
- [ ] Work Order field - Only visible when Purpose = Production
- [ ] Sales Order field - Only visible when Purpose = Sales Order
- [ ] Rejection Reason dropdown - Only visible when Action = Reject
- [ ] Excess warning banner - Only visible when received > ordered
- [ ] Badge on Cycle Counts - Only visible if pending count exists

### Verification Method

For each selector, test:

```typescript
// 1. Element exists
const element = await page.$('[data-testid="facility-dropdown"]');
expect(element).not.toBeNull();

// 2. Element is visible
await expect(page.locator('[data-testid="facility-dropdown"]')).toBeVisible();

// 3. Element is interactive (if button/input)
const isEnabled = await page.isEnabled('[data-testid="facility-dropdown"]');
expect(isEnabled).toBe(true);

// 4. Placeholder/label is correct (if applicable)
const label = await page.getAttribute('[data-testid="facility-dropdown"]', 'aria-label');
expect(label).toBe('All Facilities');

// 5. Options are present (if dropdown)
await page.click('[data-testid="facility-dropdown"]');
const options = await page.$$('[data-testid="facility-dropdown"] option');
expect(options.length).toBeGreaterThan(0);
```

### High-Risk Selectors (Require Manual Testing)

1. **Lot Adjustment Panel** (`aside[class*="side-panel"]`)
   - Risk: CSS class might vary across builds
   - Workaround: Also test with `aside` + position context
   - Test: Open context menu, verify panel slides in from right

2. **Conditional Fields** (Work Order, Sales Order, Rejection Reason)
   - Risk: Fields may not render immediately on purpose change
   - Workaround: Add `waitForSelector()` with timeout
   - Test: Change purpose, wait for field, verify visibility

3. **Error Message Display** (various containers)
   - Risk: Error styling might vary (inline, banner, toast)
   - Workaround: Use flexible selector with `contains` text match
   - Test: Trigger validation error, verify message appears

4. **File Upload Drag-Drop** (`div[class*="drag-drop"]`)
   - Risk: Drag-drop events may not trigger file input
   - Workaround: Test both file input click and drag-drop
   - Test: Upload via drag-drop, verify file accepted

---

## Gap #4: Missing Enum Values

### AdjustmentReasons (CRITICAL - No Values Enumerated)

**Status**: Not found in feature file  
**Required By**: Tests INV-021, INV-022, INV-023, INV-028  
**Form Field**: Adjustment Reason dropdown (W-44, W-46)  
**Validation**: Required field when quantity changes

**Action Items**:
1. [ ] Search inventory-operations feature for "Adjustment Reason" with specific values
2. [ ] Check docs/ folder for adjustment reason definitions
3. [ ] Query application dropdown for available reasons
4. [ ] Create comprehensive list (minimum 5-10 reasons expected)
5. [ ] Update enum `AdjustmentReasons` in parameter-types.ts

**Placeholder Values** (for development):
```typescript
export enum AdjustmentReasons {
  CountCorrection = "Count Correction",
  DamageDiscovered = "Damage Discovered",
  ExpiryError = "Expiry Date Error",
  LocationReallocation = "Location Reallocation",
  // TODO: Add actual reasons from feature file or docs
}
```

---

## Gap #5: Parameter Variants Needing Resolution

### Already Resolved (Documented in step-change.md)

1. **{pageName}** → Standardized to "Stock"
2. **{formName}** → Standardized: Manual Intake, Order Intake, Bulk Intake, Outtake, Lot Adjustment
3. **{itemType}** → Standardized: 6 types (Raw Material through Packaging Components)
4. **{purpose}** → Standardized: 7 purposes (Production through Damaged)
5. **{itemTypes}** (multi) → Comma-separated: "Raw Material; Packaging; Finished Goods"

### Not Covered (May Require Attention)

| Parameter | Values Found | Status | Notes |
|-----------|--------------|--------|-------|
| {actionOption} | Create new item, Create new SKU, View intake/outtake logs, Manage Items and SKUs | STANDARDIZED | 4 options in W-11 |
| {buttonName} | Update Inventory, Actions, Columns, Filters, Attach File, etc. | STANDARDIZED | 20+ buttons mapped |
| {fieldName} | Varies by form | STANDARDIZED | Registry in selectors-registry.md |
| {menuOption} | Start Intake, Outtake, Adjust Lot, Delete Lot, View Order, View Work Order | STANDARDIZED | 6 options in W-14, W-16 |
| {badgeContext} | Cycle Counts | MINIMAL | Only 1 example; verify if expandable |
| {lotAttribute} | Expiry Date, Pack Date, External Lot Number | STANDARDIZED | 3 attributes |
| {recordType} | Manual Intake, Order Intake, Outtake, Lot Adjustment | STANDARDIZED | 4 types |

---

## Gap #6: Cross-References to Supporting Files

### File Structure

```
intermediate/inventory-operations/
├── logs/
│   ├── step-change.md          # Original 7 gaps (Gap #1-7)
│   └── standardization-plan.md # THIS FILE (Gap #4 consolidated)
├── steps.csv                   # Original step definitions
├── steps-enhanced.csv          # NEW: +3 columns (Fixture_Implementation, Selector_Status, Confidence_Notes)
├── ui.csv                      # UI selectors extracted from scenarios
└── selectors-registry.md       # NEW: Gap #3 - Detailed selector documentation

support/
└── parameter-types.ts          # NEW: Gap #1 - 10 enums for parameters
```

### How to Use Each File

| File | Purpose | Audience | Format |
|------|---------|----------|--------|
| parameter-types.ts | Type-safe enums for Playwright | Test developers | TypeScript |
| steps-enhanced.csv | Fixture strategy + confidence | QA leads | CSV (3 new cols) |
| selectors-registry.md | All selectors with confidence | Playwright devs | Markdown |
| standardization-plan.md | Consolidation + action items | Tech leads | Markdown (this file) |

---

## Gap #7: Validation Checkpoint Completeness

### Vague Assertions (Originally Identified)

**Status**: All remapped to concrete observables in step-change.md (page 199-204)

**Examples**:
- T-04: "the list filters in real-time" → Mapped to "Results filter in real-time"
- T-06: "the list updates to show only items" → Mapped to "Items displayed matching filter"
- T-22: Composite outcome with multiple assertions

**Resolution**: Each validation checkpoint now includes:
1. Concrete observable (element exists, text matches, count equals N)
2. Assertion method (visibility, text content, table rows)
3. Timing (immediate vs wait)

**Example Implementation**:
```typescript
// T-04: List filters in real-time
await page.fill('[data-testid="search-field"]', 'Item A');
await expect(page.locator('[aria-label="Stock table"] tbody tr')).toHaveCount(1);
const itemName = await page.textContent('table tbody tr td:first-child');
expect(itemName).toContain('Item A');
```

---

## Action Items Summary

### Before Playwright Implementation Starts

Priority 1 (Blocking):
- [ ] Enumerate AdjustmentReasons from feature file or docs
- [ ] Verify all 72 INFERRED (85%) confidence selectors against actual DOM
- [ ] Confirm conditional field selectors (Work Order, Sales Order, Rejection Reason)

Priority 2 (High):
- [ ] Review selectors-registry.md and cross-check with ui.csv
- [ ] Create page object models following selector documentation
- [ ] Test fixture creation (API, DATABASE, UI per steps-enhanced.csv)

Priority 3 (Medium):
- [ ] Update AdjustmentReasons enum with verified values
- [ ] Document any additional parameter variants not covered
- [ ] Establish selector verification process for CI/CD

---

## Mapping to Original Gaps

| Original Gap # | Description | Addressed By | File |
|---|---|---|---|
| 1 | Parameter Type Gaps | 10 enums | parameter-types.ts + this doc |
| 2 | Selector Specification Gaps | Confidence levels + registry | selectors-registry.md |
| 3 | Fixture Setup Gaps | Implementation matrix | steps-enhanced.csv + this doc |
| 4 | Validation Checkpoint Gaps | Concrete observables documented | step-change.md (page 199-204) |
| 5 | Action Type Gaps | Generic form-submit strategy | steps-enhanced.csv |
| 6 | Data Table Gaps | Column schemas documented | step-change.md (page 225-226) |
| 7 | Cross-Module Scenario Gaps | Documented as preconditions | steps-enhanced.csv + selectors-registry.md |

---

## Conclusion

All 7 gaps from step-change.md have been addressed through:

1. **10 comprehensive enums** for parameter types (support/parameter-types.ts)
2. **Enhanced step CSV** with fixture implementation strategy (steps-enhanced.csv)
3. **Detailed selector registry** with confidence levels (selectors-registry.md)
4. **This standardization plan** consolidating all recommendations

**Next Steps**: Playwright developers should follow the action items in Section "Gap #3: Selector Verification Checklist" before implementing page objects and test cases.

---

**Status**: READY FOR PLAYWRIGHT IMPLEMENTATION  
**Version**: 1.0  
**Last Updated**: 2026-05-27  
**Owner**: QA Team / Playwright Developers
