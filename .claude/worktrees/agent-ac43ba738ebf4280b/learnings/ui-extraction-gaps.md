# Learning: UI Extraction Gaps from Feature Files

## Problem Statement
When extracting UI information from Gherkin feature files and consolidated steps, several critical gaps emerged that make it difficult for Playwright developers to implement actual test code without significant guesswork.

## Gaps Identified

### 1. No Explicit URL Paths in Step Definitions
- **Gap**: Steps like "I navigate to {moduleName} and open the {pageName} page" contain no explicit mapping to actual URL paths
- **Where**: W-01 step in steps.csv, feature line 16
- **Impact**: Playwright developers must infer `/inventory/stock` from the generic parameter values "Inventory" and "Stock"
- **Risk**: Multiple team members may infer different URL patterns (e.g., `/inventory/items`, `/stock/view`, etc.)
- **Recommendation**: Create a parameter type or lookup table mapping {moduleName} + {pageName} pairs to concrete URL paths

### 2. CSS/XPath Selectors Not Captured in Feature Files
- **Gap**: Feature files describe what elements exist ("columns are visible", "tabs show only items") but contain no selector information
- **Where**: T-01 through T-07 validation steps, feature lines 17-63
- **Impact**: Must infer selectors like `data-testid=stock-table`, `button[role="tab"]`, etc. from domain knowledge
- **Risk**: Selectors may not match actual implementation; no way to validate against live application
- **Recommendation**: Add a selector registry or cross-reference document linking step assertions to actual CSS/XPath patterns

### 3. Fixture Dependencies Not Explicit in Steps
- **Gap**: Given steps (G-01, G-02, G-03) reference fixtures like "authenticated as a Manufacturer" and "module is open" but don't specify:
  - What API calls are needed for setup
  - What test data factories to use
  - Whether UI navigation or API setup is preferred
- **Impact**: Two developers might implement the same given step using different setup strategies
- **Recommendation**: Extend steps.csv with a "Fixture_Implementation" column indicating the preferred setup approach (API, UI, or DB)

### 4. Parameter Types Not Defined for Domain Values
- **Gap**: Step parameters like {itemTypes}, {fieldName}, {dropdownName}, {tabCategory} appear in steps but no parameter type definitions exist
- **Where**: G-03, W-03, W-05, W-02
- **Impact**: Regex patterns become overly permissive (e.g., `^I type (.+) in the "(.+)" field$` matches too many things)
- **Recommendation**: Create support/parameter-types.ts with definitions for all domain-specific enums:
  - ItemTypes = 'Raw Material' | 'Packaging' | 'Finished Goods' | 'Semi Finished Goods' | 'Supplies' | 'Packaging Components'
  - FieldName = 'Search inventory items' | 'Item Name' | etc.
  - TabCategory = 'Raw Materials' | 'Packaging' | 'Finished Goods' | etc.

### 5. Login Required Not Documented
- **Gap**: G-01 ("I am authenticated as a {actorRole}") is assumed to set login state, but "Login_Required" is not propagated to subsequent steps
- **Impact**: Unclear whether each test needs separate login fixture or shared auth state
- **Recommendation**: Steps.csv should include a "Login_Required" column that defaults to inherited from Given steps

### 6. Validation Checkpoints Vague
- **Gap**: Assertions like "the list filters in real-time" (T-04) don't specify concrete observables
- **Impact**: Hard to know what condition to wait for or what DOM state to assert
- **Recommendation**: Validation steps should reference specific selectors and expected DOM states (e.g., "table rows count = 5" or "tbody tr:not(.hidden) > length")

### 7. DataTable Structures Undefined
- **Gap**: Steps W-02 and T-01 accept DataTables but no schema is defined
- **Where**: Feature lines 47-53 (tabs list), 18-45 (columns list)
- **Impact**: Developers must infer that first column is "tab" or "column" and structure is a map with single key
- **Recommendation**: Document the exact schema for each DataTable step (column names, data types, required fields)

### 8. Parameterization Opportunities Missed
- **Gap**: "I click each tab in the following list" (W-02) vs "I click the {dropdownName} dropdown" (W-05) use different patterns for clicking
- **Impact**: Inconsistent step definition style across the suite
- **Recommendation**: Consolidate to either "I click each {elementType} in the following list" or provide explicit tab-by-tab variant

## Impact on Playwright Implementation

Without addressing these gaps, Playwright test developers will:
1. Create duplicate selectors (one developer uses `[data-testid="search"]`, another uses `input[placeholder="Search"]`)
2. Write inconsistent fixtures (one uses API to set up items, another adds via UI)
3. Create ambiguous parameter types leading to false-positive step matches
4. Write unstable waits because validation checkpoints are vague

## Recommended Next Steps

1. **Create support/parameter-types.ts** with all domain enums referenced in steps.csv
2. **Extend steps.csv** with "Fixture_Implementation" and "Validation_Selector" columns
3. **Create a Selector Registry** mapping step assertions to concrete CSS/XPath patterns
4. **Create a URL Mapping Table** for {moduleName} + {pageName} → /actual/url patterns
5. **Enforce parameter type definitions** in step validation before steps are used in test code
