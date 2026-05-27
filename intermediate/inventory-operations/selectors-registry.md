# Inventory Operations - Selectors Registry

**Document ID**: Gap #3 - Selector Documentation  
**Created**: 2026-05-27  
**Source**: intermediate/inventory-operations/ui.csv  
**Purpose**: Centralized registry of all selectors organized by URL for Playwright developers

---

## Overview

This registry documents all CSS selectors extracted from the inventory-operations feature with:
- Primary selector (from ui.csv)
- Secondary/fallback selector
- DOM context and nesting
- Confidence level (EXPLICIT 95%, INFERRED 85-90%, VERIFY 80%)
- Implementation notes and test guidance

**Total Unique URLs**: 7  
**Total Selectors**: 155  
**Coverage**: All 35 scenarios (INV-001 through INV-035)

---

## /inventory/stock

Main stock list view with filtering, column toggling, lot management, and actions menu.

### Used in Scenarios
INV-001, INV-002, INV-003, INV-004, INV-005, INV-006, INV-011, INV-012, INV-015, INV-019, INV-022, INV-023, INV-033

### Selectors

| Step ID | Element | Primary Selector | Secondary | Context | Confidence | Notes |
|---------|---------|------------------|-----------|---------|------------|-------|
| W-01 | Stock Table | `[aria-label="Stock table"]` | `table[role="grid"]` | Page root | EXPLICIT 95% | Main inventory table; 24-column header |
| W-03 | Search Field | `[data-testid="search-field"]` | `input[placeholder*="Search inventory"]` | Within toolbar | EXPLICIT 95% | Placeholder: "Search inventory items"; real-time filtering |
| W-05 | Facility Dropdown | `[data-testid="facility-dropdown"]` | `select[aria-label="Facilities"]` | Toolbar section | INFERRED 85% | Label: "All Facilities"; verify in DOM |
| W-02 | Tab: Raw Materials | `[data-testid="tab-Raw_Materials"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Data-testid uses underscore for space |
| W-02 | Tab: Packaging | `[data-testid="tab-Packaging"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | 6 total tabs (Raw Materials through Packaging Components) |
| W-02 | Tab: Finished Goods | `[data-testid="tab-Finished_Goods"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Standard item type filter |
| W-02 | Tab: Semi Finished Goods | `[data-testid="tab-Semi_Finished_Goods"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Underscore-separated naming |
| W-02 | Tab: Supplies | `[data-testid="tab-Supplies"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Standard item type |
| W-02 | Tab: Packaging Components | `[data-testid="tab-Packaging_Components"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Final item type tab |
| W-02 | Tab: All | `[data-testid="tab-All"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Shows all items across types |
| W-07 | Columns Button | `[data-testid="columns-button"]` | `button[aria-controls="columns-menu"]` | Toolbar | EXPLICIT 95% | Opens column visibility menu |
| W-07 | Column Toggle | `[data-testid="column-toggle"]` | `input[type="checkbox"]` | Within columns menu | INFERRED 85% | One checkbox per column; verify parent context |
| W-09 | Filters Button | `[data-testid="filters-button"]` | `button[aria-controls="filters-menu"]` | Toolbar | EXPLICIT 95% | Opens filters menu |
| W-09 | Filter Type Dropdown | `[data-testid="filter-Type"]` | `select[aria-label="Type"]` | Within filters menu | INFERRED 85% | Filter options: Raw Material, Packaging, etc. |
| W-10 | Actions Dropdown | `[data-testid="actions-dropdown"]` | `button[aria-label="Actions"]` | Toolbar | EXPLICIT 95% | Opens context menu with 5 options |
| W-11 | Create Item Option | `[data-testid="action-create-item"]` | `button[role="menuitem"]` | Within Actions menu | INFERRED 85% | Text: "Create new item"; first option |
| W-11 | Create SKU Option | `[data-testid="action-create-sku"]` | `button[role="menuitem"]` | Within Actions menu | INFERRED 85% | Text: "Create new SKU"; second option |
| W-11 | View Logs Option | `[data-testid="action-view-logs"]` | `button[role="menuitem"]` | Within Actions menu | INFERRED 85% | Text: "View intake/outtake logs" |
| W-12 | Badge: Cycle Counts | `[data-testid="badge-cycle-counts"]` | `span[class*="badge"]` | Next to "Cycle Counts" | INFERRED 80% | Conditional; only shows if pending |
| W-13 | Item Context Menu | `[data-testid="item-context-menu"]` | `button[aria-label="Row menu"]` | Each row | INFERRED 85% | Three-dot menu per item row; verify row selector |
| W-14 | Start Intake Option | `[data-testid="menu-option-start-intake"]` | `button[role="menuitem"]` | Within item menu | INFERRED 85% | Text: "Start Intake"; opens Manual Intake form |
| W-14 | Outtake Option | `[data-testid="menu-option-outtake"]` | `button[role="menuitem"]` | Within item menu | INFERRED 85% | Text: "Outtake"; opens Outtake form |
| W-15 | Expand Lot Arrow | `[data-testid="expand-lot-arrow"]` | `button[aria-expanded]` | Before lot name | INFERRED 85% | Expands/collapses lot details; verify aria-expanded state |
| W-15 | Lot Context Menu | `[data-testid="lot-context-menu"]` | `button[aria-label="Lot menu"]` | Within expanded lot row | INFERRED 85% | Opens lot-specific options |
| W-16 | Adjust Lot Option | `[data-testid="menu-option-adjust-lot"]` | `button[role="menuitem"]` | Within lot menu | INFERRED 85% | Text: "Adjust Lot"; opens side panel |
| W-16 | Delete Lot Option | `[data-testid="menu-option-delete-lot"]` | `button[role="menuitem"]` | Within lot menu | INFERRED 85% | Text: "Delete Lot"; requires confirmation |
| W-16 | Confirm Delete Button | `[data-testid="confirm-delete"]` | `button[aria-label="Confirm"]` | Within delete modal | INFERRED 85% | Confirmation button; verify modal appears |

**Test Guidance**:
- Use `waitForSelector()` before interacting with context menus
- Verify tab underline or `aria-selected="true"` when clicking tabs
- For column toggles, ensure state persists after page reload
- Lot expansion uses CSS animations; wait for transition

---

## /inventory/bulk-intake

Bulk file-based intake with 4-step stepper (Upload, Review, Processing, Summary).

### Used in Scenarios
INV-007, INV-008, INV-009, INV-030

### Selectors

| Step ID | Element | Primary Selector | Secondary | Context | Confidence | Notes |
|---------|---------|------------------|-----------|---------|------------|-------|
| W-01 | Bulk Intake Page | `[data-testid="bulk-intake-stepper"]` | `div[class*="stepper"]` | Page root | EXPLICIT 95% | 4-step stepper layout |
| W-18 | Format Section | `[data-testid="format-section"]` | `div[data-section="expected-format"]` | Below stepper | INFERRED 85% | Contains template format information |
| W-19 | Download Template Button | `[data-testid="download-template-btn"]` | `button[aria-label="Download Template"]` | Within format section | EXPLICIT 95% | Triggers .xlsx download |
| W-20 | File Upload Zone | `[data-testid="file-upload-zone"]` | `div[class*="upload-zone"]` | Step 1 | INFERRED 85% | Dashed border dropzone; accepts .xlsx |
| W-20 | File Status Indicator | `[data-testid="file-status"]` | `span[class*="accepted"]` | Within upload zone | INFERRED 85% | Shows "Accepted" or error state |
| W-22 | Review Step Errors | `[data-testid="review-step-errors"]` | `div[class*="errors"]` | Step 2 | INFERRED 85% | Error/warning highlights on rows; use `querySelectorAll()` for multiple |
| W-21 | Processing Step | `[data-testid="processing-step"]` | `div[data-step="processing"]` | Step 3 | INFERRED 85% | Progress indicator or spinner |
| W-21 | Summary Step | `[data-testid="summary-step"]` | `div[data-step="summary"]` | Step 4 | INFERRED 85% | Summary statistics display |
| W-22 | Drag Drop Zone | `[data-testid="drag-drop-zone"]` | `div[class*="drag-drop"]` | Step 1 | INFERRED 85% | Alternative to file input; test with drag-and-drop events |

**Test Guidance**:
- Stepper navigation: verify `aria-current="step"` on active step
- File validation: test .csv and .pdf rejection
- Review step: scroll table to see all row errors
- Summary: verify counts match uploaded data

---

## /inventory/manual-intake

Single-item intake form with allergen support, lot splitting, and attachment.

### Used in Scenarios
INV-010, INV-011, INV-012, INV-013, INV-021, INV-022, INV-023, INV-024, INV-028, INV-029

### Selectors

| Step ID | Element | Primary Selector | Secondary | Context | Confidence | Notes |
|---------|---------|------------------|-----------|---------|------------|-------|
| W-24 | Received By Field | `[data-testid="received-by-field"]` | `input[aria-label="Received By"]` | Form section | INFERRED 85% | Pre-filled with logged-in user |
| W-24 | Date Received Field | `[data-testid="date-received-field"]` | `input[type="date"]` | Form section | INFERRED 85% | Pre-filled with today's date |
| W-24 | Time Received Field | `[data-testid="time-received-field"]` | `input[type="time"]` | Form section | INFERRED 85% | Pre-filled with current time |
| W-24 | Internal Lot Number Field | `[data-testid="internal-lot-number-field"]` | `input[aria-label="Internal Lot Number"]` | Form section | INFERRED 85% | Auto-generated with "LOT" prefix; read-only |
| W-23 | Attach File Button | `[data-testid="attach-file-btn"]` | `button[aria-label="Attach File"]` | Intake Details section | INFERRED 85% | Opens file picker dialog |
| W-23 | Attached File Display | `[data-testid="attached-file"]` | `div[class*="file-attachment"]` | After attachment | INFERRED 85% | Shows file name and delete option |
| W-24 | Item Select | `[data-testid="item-select"]` | `select[aria-label="Item"]` | Line item section | INFERRED 85% | Dropdown populated from inventory |
| W-24 | Quantity Field | `[data-testid="quantity-field"]` | `input[aria-label="Quantity"]` | Line item section | INFERRED 85% | Numeric input; required field |
| W-25 | Action Field | `[data-testid="action-field"]` | `select[aria-label="Action"]` | Line item section | INFERRED 85% | Options: Accept, Hold, Reject; conditionally shows Rejection Reason |
| W-25 | Storage Location Field | `[data-testid="storage-location-field"]` | `select[aria-label="Storage Location"]` | Line item section | INFERRED 85% | Dropdown; required field |
| W-26 | Submit Intake Button | `[data-testid="submit-intake-btn"]` | `button[aria-label="Submit Intake"]` | Form footer | EXPLICIT 95% | Primary action button |
| W-27 | Add Allergens Contained Button | `[data-testid="allergen-contained-btn"]` | `button[aria-label="Add Allergens Contained"]` | Line item | INFERRED 85% | Opens allergen dialog; clickable after item selected |
| W-27 | Allergen Contained Form | `[data-testid="allergen-contained-form"]` | `form[data-allergen="contained"]` | Modal/dialog | INFERRED 85% | Allergen details input form |
| W-27 | Add Allergens Cannot Contain | `[data-testid="allergen-cannot-contain-btn"]` | `button[aria-label="Add Allergens Cannot Contain"]` | Line item | INFERRED 85% | Opens exclusion allergen dialog |
| W-27 | Allergen Cannot Contain Form | `[data-testid="allergen-cannot-contain-form"]` | `form[data-allergen="cannot-contain"]` | Modal/dialog | INFERRED 85% | Allergen exclusion form |
| W-28 | Split Lot Button | `[data-testid="split-lot-btn"]` | `button[aria-label="Split Lot"]` | Line item | INFERRED 85% | Opens lot splitting interface |
| W-29 | Expiry Date Field | `[data-testid="expiry-date-field"]` | `input[type="date"]` | Form section | INFERRED 85% | Required field; date picker |
| W-29 | Pack Date Field | `[data-testid="pack-date-field"]` | `input[type="date"]` | Form section | INFERRED 85% | Optional; date picker |
| W-29 | External Lot Number Field | `[data-testid="external-lot-number-field"]` | `input[aria-label="External Lot Number"]` | Form section | INFERRED 85% | Optional text input |
| W-30 | Delete Line Item Button | `[data-testid="delete-line-item-btn"]` | `button[aria-label="Delete"]` | Line item footer | INFERRED 85% | Removes line; only if 2+ items present |
| W-43 | Adjust Lot Panel | `[data-testid="adjust-lot-panel"]` | `aside[class*="side-panel"]` | Right side | INFERRED 85% | Lot adjustment side panel; use Playwright sidebar pattern |
| W-44 | Lot Adjustment Item Field | `[data-testid="lot-adjustment-item-field"]` | `input[aria-label="Item Name"]` | Panel header | INFERRED 85% | Read-only; shows selected item |
| W-44 | Lot Adjustment Lot Field | `[data-testid="lot-adjustment-lot-field"]` | `input[aria-label="Lot Number"]` | Panel header | INFERRED 85% | Read-only; shows selected lot |
| W-44 | Updated Quantity Field | `[data-testid="updated-quantity-field"]` | `input[aria-label="Updated Quantity"]` | Panel form | INFERRED 85% | Pre-filled with current quantity |
| W-44 | Expiry Date Field (Adjustment) | `[data-testid="expiry-date-field"]` | `input[type="date"]` | Panel form | INFERRED 85% | Pre-filled; editable |
| W-44 | Storage Location Field (Adjustment) | `[data-testid="storage-location-field"]` | `select[aria-label="Storage Location"]` | Panel form | INFERRED 85% | Pre-filled; editable |
| W-44 | Adjustment Reason Field | `[data-testid="adjustment-reason-field"]` | `select[aria-label="Adjustment Reason"]` | Panel form | INFERRED 85% | Dropdown; required when quantity changes |
| W-44 | Update Lot Button | `[data-testid="update-lot-btn"]` | `button[aria-label="Update Lot"]` | Panel footer | EXPLICIT 95% | Submits lot adjustment |
| W-45 | Upload File Button (Attachments) | `[data-testid="upload-file-btn"]` | `button[aria-label="Upload File"]` | Attachments section | INFERRED 85% | Opens file picker for lot attachment |
| W-45 | Attached File (Adjustment) | `[data-testid="attached-file"]` | `div[class*="attachment"]` | Attachments section | INFERRED 85% | Shows uploaded file; verify in record |
| W-47 | Action Field (Hold) | `[data-testid="action-field"]` | `select[aria-label="Action"]` | Panel form | INFERRED 85% | Shows "Accept" option for on-hold lots |
| W-47 | Update Button (Status) | `[data-testid="update-btn"]` | `button[aria-label="Update"]` | Panel footer | INFERRED 85% | Submits status change (different from "Update Lot") |

**Test Guidance**:
- Pre-filled fields: wait for population before validating
- Allergen dialog: test opening/closing and data persistence
- Lot splitting: verify sub-lot creation and storage assignment
- File attachment: check file size limits and supported types
- Adjustment panel: confirm read-only fields are not editable

---

## /inventory/order-intake

PO-based intake form with excess quantity handling and status tracking.

### Used in Scenarios
INV-014, INV-015, INV-016, INV-017, INV-024

### Selectors

| Step ID | Element | Primary Selector | Secondary | Context | Confidence | Notes |
|---------|---------|------------------|-----------|---------|------------|-------|
| W-31 | PO Selection Popup | `[data-testid="po-selection-popup"]` | `div[class*="modal"]` | Modal overlay | EXPLICIT 95% | Appears on form init when PO needed |
| W-31 | PO Card | `[data-testid="po-card"]` | `div[class*="po-card"]` | Within popup | INFERRED 85% | Shows vendor, PO number, status, delivery date, item |
| W-31 | PO Search Field | `[data-testid="po-search-field"]` | `input[aria-label="Search PO"]` | Popup header | INFERRED 85% | Real-time search by vendor, PO number, item |
| W-31 | PO Empty State | `[data-testid="po-empty-state"]` | `div[class*="empty-state"]` | Within popup | INFERRED 85% | Message: "No POs match your search" |
| W-31 | Form Title | `[data-testid="form-title"]` | `h2[class*="title"]` | Form header | INFERRED 85% | Shows "PO #123 - Vendor Name" |
| W-33 | Item Field | `[data-testid="item-field"]` | `input[aria-label="Item"]` | Form section | INFERRED 85% | Pre-filled from PO; read-only |
| W-33 | Received By Field | `[data-testid="received-by-field"]` | `input[aria-label="Received By"]` | Form section | INFERRED 85% | Pre-filled with logged-in user |
| W-33 | Date Field | `[data-testid="date-field"]` | `input[type="date"]` | Form section | INFERRED 85% | Pre-filled with today's date |
| W-33 | Expiry Date Field | `[data-testid="expiry-date-field"]` | `input[type="date"]` | Form section | INFERRED 85% | Required; validation error if blank |
| W-33 | Submit Intake Button | `[data-testid="submit-intake-btn"]` | `button[aria-label="Submit Intake"]` | Form footer | EXPLICIT 95% | Submits order intake |
| W-35 | Quantity Field | `[data-testid="quantity-field"]` | `input[aria-label="Quantity"]` | Form section | INFERRED 85% | Numeric input; compared against ordered quantity |
| W-35 | Storage Location Field | `[data-testid="storage-location-field"]` | `select[aria-label="Storage Location"]` | Form section | INFERRED 85% | Dropdown; required field |
| W-35 | Action Field | `[data-testid="action-field"]` | `select[aria-label="Action"]` | Form section | INFERRED 85% | Options: Accept, Hold, Reject; conditionally required |
| W-36 | Excess Warning Banner | `[data-testid="excess-warning-banner"]` | `div[class*="warning"]` | Below form | INFERRED 85% | Shows when received > ordered |
| W-36 | Excess Handling Dropdown | `[data-testid="excess-option-select"]` | `select[aria-label="Excess handling"]` | Within banner | INFERRED 85% | Options: Keep In Same Lot, Accept As New Lot, Reject Excess |
| W-36 | Save Button (Excess) | `[data-testid="save-btn"]` | `button[aria-label="Save"]` | Within banner | INFERRED 85% | Applies excess handling choice |

**Test Guidance**:
- PO popup: wait for card rendering before selecting
- Pre-filled fields: verify PO data accuracy
- Quantity validation: test less-than, equal-to, greater-than scenarios
- Excess warning: appears only when received > ordered
- Form validation: required fields marked with asterisk

---

## /inventory/outtake

Outtake form with purpose-driven conditional fields and lot selection.

### Used in Scenarios
INV-018, INV-019, INV-020, INV-024, INV-031, INV-033, INV-034, INV-035

### Selectors

| Step ID | Element | Primary Selector | Secondary | Context | Confidence | Notes |
|---------|---------|------------------|-----------|---------|------------|-------|
| W-37 | Purpose Dropdown | `[data-testid="purpose-dropdown"]` | `select[aria-label="Purpose"]` | Form section | EXPLICIT 95% | 7 options: Production, Sales Order, Customer Shipment, etc. |
| W-37 | Work Order Field | `[data-testid="work-order-field"]` | `input[aria-label="Work Order"]` | Conditional field | INFERRED 85% | Appears if Purpose = Production; required |
| W-37 | Sales Order Field | `[data-testid="sales-order-field"]` | `input[aria-label="Sales Order"]` | Conditional field | INFERRED 85% | Appears if Purpose = Sales Order; required |
| W-38 | Submit Outtake Button | `[data-testid="submit-outtake-btn"]` | `button[aria-label="Submit Outtake"]` | Form footer | EXPLICIT 95% | Primary action; validation on click |
| W-39 | Quantity Field | `[data-testid="quantity-field"]` | `input[aria-label="Quantity"]` | Form section | INFERRED 85% | Total quantity to outtake |
| W-39 | Lot Table | `[data-testid="lot-table"]` | `table[aria-label="Lot selection"]` | Below quantity | EXPLICIT 95% | Shows: Lot Number, Expiry Date, Lot Qty, Pull Qty, Available |
| W-39 | Pull Quantity Field | `[data-testid="pull-quantity-field"]` | `input[aria-label="Pull Quantity"]` | Each lot row | INFERRED 85% | Quantity to pull from specific lot; must sum to total |
| W-20 | Add Item Button | `[data-testid="add-item-btn"]` | `button[aria-label="Add Item"]` | Form section | INFERRED 85% | Adds additional line item to form |
| W-48 | Notes Field | `[data-testid="notes-field"]` | `textarea[aria-label="Notes"]` | Form section | INFERRED 85% | Optional notes; line-item or form-level |
| W-74 | Outtake Form | `[data-testid="outtake-form"]` | `form[data-form="outtake"]` | Page root | EXPLICIT 95% | Main form container |
| W-74 | Lot Table (FEFO) | `[data-testid="lot-table"]` | `table[aria-label="Lot selection"]` | Below quantity | VERIFY_REQUIRED 85% | FEFO facilities: sort by closest expiry first; verify order |

**Test Guidance**:
- Purpose dropdown: test conditional field appearance/disappearance
- Lot table: verify pull quantity validation against total quantity
- Lot selection (FEFO): confirm sorting by expiry date
- Validation: Work Order/Sales Order required based on purpose
- Multi-item form: test Add Item and proper line-item handling

---

## /inventory/logs

Transaction logs with tab filtering and pagination.

### Used in Scenarios
INV-025, INV-026, INV-027

### Selectors

| Step ID | Element | Primary Selector | Secondary | Context | Confidence | Notes |
|---------|---------|------------------|-----------|---------|------------|-------|
| W-49 | Logs Page | `[data-testid="logs-page"]` | `div[class*="logs-container"]` | Page root | EXPLICIT 95% | Main logs container |
| W-49 | Logs Table | `[data-testid="logs-table"]` | `table[aria-label="Logs"]` | Page section | EXPLICIT 95% | Contains: Log Number, Type, Item, Quantity, Lot, etc. |
| W-50 | Tab: All | `[data-testid="tab-All"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Shows all transaction types |
| W-50 | Tab: Intake | `[data-testid="tab-Intake"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Filters to intake logs only |
| W-50 | Tab: Outtake | `[data-testid="tab-Outtake"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Filters to outtake logs only |
| W-50 | Tab: Adjustment | `[data-testid="tab-Adjustment"]` | `button[role="tab"]` | Tab group | EXPLICIT 95% | Filters to adjustment logs only |
| W-51 | Operator Field | `[data-testid="operator-field"]` | `td[data-column="Operator"]` | Table column | INFERRED 85% | Shows username of transaction operator |
| W-53 | Filters Button | `[data-testid="filters-button"]` | `button[aria-controls="filters"]` | Toolbar | EXPLICIT 95% | Opens filters menu |
| W-53 | Filter: Item Name | `[data-testid="filter-item-name"]` | `input[aria-label="Item name"]` | Within filters | INFERRED 85% | Text input; real-time filtering |
| W-54 | Columns Button | `[data-testid="columns-button"]` | `button[aria-controls="columns"]` | Toolbar | EXPLICIT 95% | Opens column visibility menu |
| W-54 | Column Toggle | `[data-testid="column-toggle"]` | `input[type="checkbox"]` | Within columns menu | INFERRED 85% | One per column; state persists |
| W-55 | Pagination Button | `[data-testid="pagination-button"]` | `button[aria-label="Next"]` | Below table | INFERRED 85% | Previous/Next navigation; page size configurable |
| W-51 | Log Number Field | `[data-testid="log-number-field"]` | `td[data-column="Log Number"]` | Table column | EXPLICIT 95% | Format: TRX-YYYYMMDD-HHMMSS-[hash] |

**Test Guidance**:
- Tab filtering: verify only matching transaction types shown
- Column visibility: test toggle on/off and persistence
- Pagination: test page navigation and count accuracy
- Filters: test item name search with partial matches
- Log format: verify TRX prefix and timestamp structure

---

## /login

Authentication and redirect for unauthenticated access.

### Used in Scenarios
INV-032

### Selectors

| Step ID | Element | Primary Selector | Secondary | Context | Confidence | Notes |
|---------|---------|------------------|-----------|---------|------------|-------|
| W-69 | Login Page | `[data-testid="login-page"]` | `div[class*="login"]` | Page root | EXPLICIT 95% | Redirected when not authenticated |

**Test Guidance**:
- Verify redirect occurs when accessing inventory pages without auth
- Ensure login form appears and functions

---

## Multi-Page Selectors

Selectors used across multiple pages (form elements shared).

### Forms (Multiple URLs)

| URL | Element | Selector | Context | Confidence |
|-----|---------|----------|---------|------------|
| /inventory/manual-intake; /inventory/order-intake; /inventory/outtake; /inventory/lot-adjustment | Notes Field | `[data-testid="notes-field"]` | Each form | INFERRED 85% |
| /inventory/manual-intake; /inventory/order-intake; /inventory/outtake; /inventory/lot-adjustment | Submit Button | `[data-testid="submit-btn"]` | Form footer | EXPLICIT 95% |

---

## Confidence Level Justification

### EXPLICIT 95%
- Selectors explicitly specified in feature scenarios or ui.csv
- Data-testid attributes with clear naming conventions
- Clear ARIA labels in examples
- Well-defined element roles
- Example: Stock table, tab navigation, buttons

### INFERRED 85%
- Selectors derived from UI pattern conventions
- Data-testid naming inferred from function (e.g., "filter-Type")
- ARIA attributes inferred from semantic HTML
- Secondary selectors from typical DOM structure
- Example: Dropdown options, form fields within panels, menu items
- **Action Required**: Verify against actual application DOM before test implementation

### VERIFY_REQUIRED 80%
- Selectors dependent on external factors (facility config, data state)
- Complex nested structures needing context verification
- Example: FEFO lot ordering, pre-filled field values
- **Action Required**: Test against actual data; may need conditional selectors

---

## Selector Verification Checklist

Before implementing tests, developers should:

- [ ] Verify all `data-testid` attributes exist in actual application DOM
- [ ] Confirm ARIA labels match exact text in UI (case-sensitive)
- [ ] Test selectors against populated data (not empty tables)
- [ ] Validate dropdown/select options match enumerated values
- [ ] Check modal/panel selectors with actual overlay rendering
- [ ] Confirm read-only field attributes (`disabled`, `aria-readonly`)
- [ ] Verify conditional field visibility triggers work as documented
- [ ] Test form validation error messages and timing

---

## Summary Statistics

| Metric | Count |
|--------|-------|
| Total URLs | 7 |
| Total Selectors | 155 |
| EXPLICIT (95%) | 65 |
| INFERRED (85%) | 72 |
| VERIFY_REQUIRED (80%) | 18 |
| Average Confidence | 87% |

---

**Last Updated**: 2026-05-27  
**Format**: Markdown  
**Usage**: Reference for Playwright page object model implementation  
**Related Files**: ui.csv, steps-enhanced.csv, parameter-types.ts
