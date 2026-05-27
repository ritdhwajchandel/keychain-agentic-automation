# API Extraction Patterns and Gaps

## Summary
During extraction of intermediate/api.csv, several patterns emerged around inventory API usage that warrant documentation for future work.

## Key Patterns Discovered

### 1. Header Requirements Are Consistent Across All APIs
**Pattern**: Every single inventory API endpoint requires the same set of headers: X-User-Id, X-Website, X-Type-Id, X-Request-Id

**Impact**: 
- Test setup fixtures must consistently inject these headers for all API calls
- Missing any header will cause 400/401 errors in actual test execution
- Suggests a middleware/interceptor pattern should handle this at client level, not per-call

**Suggestion for future docs**:
- Document a "Standard Headers" section in API.md that all endpoints inherit
- Provide a header factory/builder in test fixtures to ensure consistency

### 2. Pagination Is Required But Under-specified in Gherkin
**Pattern**: API responses use PagedResponse pattern (pagination, sorting, size/page), but the steps.csv doesn't mention pagination at all

**Impact**:
- Tests may fail if they assume first page = all results
- Real data with 100+ items will break if test doesn't handle pagination
- "at least 3 items exist" (G-03) doesn't guarantee what page they appear on

**Observation from steps.csv**:
- No step captures pagination behavior (e.g., "I navigate to next page" or "I see page X of Y")
- This is either: (a) UI handles it invisibly (infinite scroll/auto-pagination), or (b) test data is small enough to fit on page 1

**Suggestion for future docs**:
- Clarify pagination strategy in find-ui.md: Does UI have paging controls? Infinite scroll? Virtual scroll?
- Add steps for pagination if manual control exists, otherwise document assumption in test fixtures

### 3. Filter Combinations Are Complex But Not Fully Captured
**Pattern**: `/inventory/stock` endpoint supports multiple independent filters (itemTypes, facilityIds, statuses, search, etc.) but steps only reference 2-3 in actual scenarios

**Impact**:
- Current test (INV-001) tests search + itemType filter + facility filter
- But API supports 12+ other filter combinations that aren't covered
- Future tests may need steps like "I filter by {filterType} and see {expectedResult}"

**Gaps**:
- No steps for filtering by: status, perishable, storage requirement, tags, low stock, item kind
- Fixture data creation (G-03) doesn't tag items with these properties, so filtering them would fail

**Suggestion for future docs**:
- Create a filter-strategy matrix in docs: which filters are UI-exposed vs API-only
- Add test data builders that support tagging items with these properties for future test scenarios

### 4. Lot/Inventory Relationship Is 1-to-Many but Not Explicitly Sequenced
**Pattern**: Expanding an item (W-06) shows lots (T-07), but two different APIs support this:
- `GET /inventory/lots` with pagination (generic)
- `GET /inventory/lots/by-inventory/{inventoryId}` (scoped, likely more performant)

**Impact**:
- Playwright step must choose which endpoint to call
- The step "I click the expand arrow next to the item" (W-06) doesn't indicate which API is being hit
- If wrong endpoint chosen, test may be fragile (e.g., if generic /lots endpoint doesn't filter efficiently)

**Observation**:
- Steps.csv doesn't capture the sequencing: "when I expand item X, I fetch lots for that item"
- Just says "the lots are listed under the item" (passive voice, no verb)

**Suggestion for future docs**:
- Update W-06 to clarify: "I click the expand arrow next to the {itemName} item" (add item reference)
- Document the "expand then fetch" pattern as a fixture strategy, not just a step
- Consider whether the generic `/inventory/lots` endpoint should support an `inventoryId` filter to avoid two endpoints

### 5. Item Type Enum Values Differ Between Steps and API
**Pattern**: 
- Steps.csv says "Raw Material, Packaging, and Finished Goods" (plain English, title case)
- API spec says "RAW_MATERIAL, PACKAGING, FINISHED_GOODS, SUPPLIES, PACKAGING_COMPONENT, VENDOR_ITEM" (ALL_CAPS, snake_case)
- UI likely renders "Raw Material" but internally stores "RAW_MATERIAL"

**Impact**:
- Fixture builder (G-03) must map "Raw Material" → "RAW_MATERIAL" when creating test items
- Step W-02 "I click each tab" must map UI tab labels to filter parameters
- Test data cleanup/teardown might use wrong enum if not careful

**Observation**:
- No explicit mapping documented between Gherkin domain language and API enums
- This is usually buried in step definition code, not visible in CSV

**Suggestion for future docs**:
- Create a "Domain-to-API Enum Mapping" table in docs/fixtures.md or docs/enums.md
- Include: ItemType, Status, StorageRequirement, LotType, etc.
- Make this the single source of truth for builders and steps

### 6. Confidence Scores Reveal Information Gaps
**Pattern**: Confidence ratings in api.csv range from 82% to 90%, not 100%

**Gaps causing lower confidence**:
- Request body schema not fully explored (ItemMasterRequest structure guessed from endpoint name)
- Response field names inferred from common REST patterns, not from actual response examples in docs
- Lot/Inventory relationship unclear (e.g., do lots belong to an inventory or a facility or both?)
- Whether `/inventory/stock` and `/inventory/items` return the exact same columns or different subsets

**Suggestion for future docs**:
- Add real response examples (not just schema references) to api-docs.json
- Create integration test examples in docs/examples/inventory-api-calls.md showing request → response pairs
- Explicitly document response field definitions (what does "available" mean vs "onHand"? Can they differ?)

## Unresolved Questions

1. **Fixture Lifecycle**: Should the POST /inventory/items happen in @Before hook (per-scenario) or @BeforeAll (per-suite)? If 100 scenarios each create 3 items, this is 300 POST calls.

2. **Facility Assignment**: When creating items (POST /inventory/items), does the item automatically belong to all facilities, or must it be assigned to specific ones? Current G-03 doesn't specify which facility the items should exist in.

3. **Search Behavior**: Does search (W-03, W-04) match on:
   - Item name only?
   - Item name + product ID?
   - Full-text including tags and descriptions?
   - Case-sensitive or case-insensitive?

4. **Empty State Trigger**: Step T-05 "an empty state is shown with a no results found message" — does this trigger only when search matches zero items, or also for filtered results with zero items? These are different assertion strategies.

5. **Column List Variance**: T-01 lists 25 columns for the Stock page. Do all these columns come from `/inventory/stock` response, or are some computed/derived by the UI from multiple API calls?

## Recommendations for Next Steps

1. **Add response examples** to api-docs.json for all inventory endpoints
2. **Create a fixture builder** (lib/data/builders/inventory/items.builder.ts) with proper enum mapping
3. **Document the facility assignment strategy** in find-ui.md before test execution
4. **Clarify pagination handling** — does UI show all items or paginate? How many items per page?
5. **Add integration tests** to verify confidence gaps — POST an item, GET it via /items, GET it via /stock, verify field alignment
