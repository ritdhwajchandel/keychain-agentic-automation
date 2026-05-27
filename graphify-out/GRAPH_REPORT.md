# Graph Report - keychain-e2egen  (2026-05-27)

## Corpus Check
- 71 files · ~52,400 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 830 nodes · 1515 edges · 77 communities (69 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d24609e8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]

## God Nodes (most connected - your core abstractions)
1. `ApiResponse` - 22 edges
2. `InventoryStockPage` - 22 edges
3. `executeRequest()` - 20 edges
4. `Architecture v2 — Proposed Restructure` - 20 edges
5. `ApiRequest` - 19 edges
6. `Config` - 17 edges
7. `ApiRequestBuilder` - 16 edges
8. `filterUndefined()` - 16 edges
9. `RequestOptions` - 16 edges
10. `executeUiRow()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `main()` --calls--> `axios`  [INFERRED]
  /Users/vickybiswas/.cline/worktrees/10400/keychain-e2egen/temp/execute-url-row.ts → /Users/vickybiswas/.cline/worktrees/10400/keychain-e2egen/temp/magiclink.ts
- `main()` --calls--> `loadConfig()`  [EXTRACTED]
  /Users/vickybiswas/code/keychain-e2egen/src/execute-row.ts → /Users/vickybiswas/code/keychain-e2egen/core/config/index.ts
- `main()` --calls--> `readCSVFile()`  [EXTRACTED]
  /Users/vickybiswas/code/keychain-e2egen/src/execute-ui-row.ts → /Users/vickybiswas/code/keychain-e2egen/core/utils/csv-parser.ts
- `executeUiRow()` --calls--> `getCSVRow()`  [EXTRACTED]
  /Users/vickybiswas/code/keychain-e2egen/src/execute-ui-row.ts → /Users/vickybiswas/code/keychain-e2egen/core/utils/csv-parser.ts
- `executeUiRow()` --calls--> `getCSVRowCount()`  [EXTRACTED]
  /Users/vickybiswas/code/keychain-e2egen/src/execute-ui-row.ts → /Users/vickybiswas/code/keychain-e2egen/core/utils/csv-parser.ts

## Communities (77 total, 8 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.08
Nodes (40): filterUndefined(), HeaderMap, inventoryHeaders(), buildItemCreate(), BuildItemCreateOverrides, buildItemMix(), assertOk(), BaseRequestOptions (+32 more)

### Community 1 - "Community 1"
Cohesion: 0.12
Nodes (37): buildAdminHeaders(), emailToSlug(), ensureSession(), fetchMagicLink(), getFreshSessionPath(), isSessionFresh(), navigateAndSaveSession(), resolveUserId() (+29 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (45): Added in this diff pass (over the previous step-validate output), By domain, By keyword, Changes Made, code:block1 (^an empty state is shown with a "(.+)" message$), code:block2 (an empty state is shown with a {emptyStateMessage}), code:block3 (an empty state is shown with a no results found message), code:block4 (^an empty state is shown with a (.+) message$) (+37 more)

### Community 3 - "Community 3"
Cohesion: 0.11
Nodes (26): getErrorMessage(), isSuccessResponse(), ApiRequestBuilder, RequestBuilderConfig, ApiEndpointRow, findApiEndpoint(), findUiSelector(), loadApiRegistry() (+18 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (23): InventoryStockPage, TAB_TO_PANEL, EXPECTED_COLUMNS, itemsHelper, stock, TABS_UNDER_TEST, chooseLocator(), constructor() (+15 more)

### Community 5 - "Community 5"
Cohesion: 0.15
Nodes (18): executeRequest(), buildUrl(), ItemsService, RequestOptions, send(), buildUrl(), LotsService, assertOk() (+10 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (31): Confidence Level Justification, EXPLICIT 95%, Forms (Multiple URLs), INFERRED 85%, /inventory/bulk-intake, /inventory/logs, /inventory/manual-intake, Inventory Operations - Selectors Registry (+23 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (27): 1. Create `docs/parameter-types.md`, 1. Step Definition Implementation Ambiguity, 2. Test Data Builder Coupling, 2. Update `docs/GHERKIN.md`, 3. Feature File Consistency, 3. Update `docs/step.md`, 4. Regex Pattern Specificity, 5. Cucumber Parameter Type Definition (+19 more)

### Community 8 - "Community 8"
Cohesion: 0.15
Nodes (23): ActionTypes, AdjustmentReasons, ButtonNames, ColumnNames, DropdownNames, ErrorMessages, ExcessHandlingOptions, FieldNames (+15 more)

### Community 9 - "Community 9"
Cohesion: 0.08
Nodes (22): 1. Waits and Timing, 2.1 Negative assertions (asserting absence), 2.2 Error messages (expected vs found), 2. Assertions, 3. Locale, Currency, and Time Conventions, 4. Configuration, 5.1 First time, 5.2 Pre-PR step inventory (mandatory if you touched features or steps) (+14 more)

### Community 10 - "Community 10"
Cohesion: 0.08
Nodes (22): 1. Parameter Type Gaps, 2. Selector Specification Gaps, 3. Fixture Setup Gaps, 4. Validation Checkpoint Gaps, 5. Action Type Gaps, 6. Data Table Gaps, 7. Cross-Module Scenario Gaps, Confidence Level Analysis (+14 more)

### Community 11 - "Community 11"
Cohesion: 0.1
Nodes (19): API Specification Verification & Validation Guide, code:bash (# Search for the endpoint), code:block2 (Row 2: POST /inventory/items), code:markdown (## Row N: {METHOD} {PATH}), code:markdown (## Row 2: POST /inventory/items), code:block5 (/inventory/items/{inventoryId}  ← inventoryId is a path para), code:block6 (GET /inventory/items?search=value&limit=10  ← search and lim), code:block7 (POST /inventory/items) (+11 more)

### Community 12 - "Community 12"
Cohesion: 0.12
Nodes (19): 1. Read steps.csv First, 2. Cross-Reference Feature Files, 3. Map Parameter Types to UI Elements, 4. Infer Selectors with Confidence, 5. Document Fixture Dependencies, 6. Specify Validation Checkpoints Concretely, 7. Handle Parameter Type Gaps, Capture Process (+11 more)

### Community 13 - "Community 13"
Cohesion: 0.22
Nodes (16): adminUrlMap, axios, { chromium }, cwd, _envFile, eq, fs, generateSession() (+8 more)

### Community 14 - "Community 14"
Cohesion: 0.12
Nodes (15): code:typescript (// Hypothetical code generator), code:python (with open('steps.csv') as f:), code:markdown (## Structural Validation Pass), code:block4, Commit References, Data Quality Risk, Example Failure Mode, Hidden Bugs (+7 more)

### Community 15 - "Community 15"
Cohesion: 0.14
Nodes (13): API Test Script - Implementation Guide, Architecture References, code:bash (npx tsx src/execute-row.ts), code:bash (npx tsx src/execute-row.ts 1 3 5), code:block20 (X-User-Id; X-Website; X-Custom-Header; X-Type-Id; X-Request-), code:bash (# Check for auth/header logic OUTSIDE RequestBuilder), code:block30 (src/), DRY Principle Verification (+5 more)

### Community 16 - "Community 16"
Cohesion: 0.13
Nodes (12): 11. Open questions to resolve before Phase 2, 12. Risks, 13. Success criteria, 1. Problem statement, 2. Why we are NOT keeping `shared/`, 3. Three-tier model, 5. Layer ownership matrix, 6. Architectural gaps this restructure closes (+4 more)

### Community 17 - "Community 17"
Cohesion: 0.13
Nodes (13): 1. No Explicit URL Paths in Step Definitions, 2. CSS/XPath Selectors Not Captured in Feature Files, 3. Fixture Dependencies Not Explicit in Steps, 4. Parameter Types Not Defined for Domain Values, 5. Login Required Not Documented, 6. Validation Checkpoints Vague, 7. DataTable Structures Undefined, 8. Parameterization Opportunities Missed (+5 more)

### Community 18 - "Community 18"
Cohesion: 0.34
Nodes (13): __dirname, __filename, loadEnv(), logMissingItem(), logResult(), main(), parseCSV(), parseCSVLine() (+5 more)

### Community 19 - "Community 19"
Cohesion: 0.34
Nodes (12): __dirname, ensureSessionIfNeeded(), featureTriggers, __filename, getFeatureType(), loadEnv(), main(), navigateAndInteract() (+4 more)

### Community 20 - "Community 20"
Cohesion: 0.18
Nodes (13): 1. Smart Header Resolution, 2. Query Parameter Handling (GET requests), 3. Authentication (BASIC Auth), 4. URL Building, code:block10 (Path: /inventory/items), code:block11 (Authorization: Basic YWRtaW46YWRtaW4xMjM=), code:block12 (API_Path:     /inventory/items), code:json ({) (+5 more)

### Community 21 - "Community 21"
Cohesion: 0.15
Nodes (11): 1. Header Requirements Are Consistent Across All APIs, 2. Pagination Is Required But Under-specified in Gherkin, 3. Filter Combinations Are Complex But Not Fully Captured, 4. Lot/Inventory Relationship Is 1-to-Many but Not Explicitly Sequenced, 5. Item Type Enum Values Differ Between Steps and API, 6. Confidence Scores Reveal Information Gaps, API Extraction Patterns and Gaps, Key Patterns Discovered (+3 more)

### Community 22 - "Community 22"
Cohesion: 0.18
Nodes (11): AdjustmentReasons Standardization, ExcessHandlingOptions Standardization, Gap #1: Parameter Type Standardization, IntakeFormTypes Standardization, InventoryModulePages Standardization, ItemTypes Standardization, LogTypes Standardization, LotStatuses Standardization (+3 more)

### Community 23 - "Community 23"
Cohesion: 0.22
Nodes (10): code:typescript (export interface Config {), code:typescript (case 'X-Custom-Header':), code:bash (npx tsx src/execute-row.ts 3), code:block24 (📡  Row 3: GET https://keychain-os-erp-uat.keychain.com/erp/i), code:block28 (Path: /inventory/items/{inventoryId}), code:bash (python3 << 'EOF'), Debug Failed Request, Pattern 3: GET with Path Parameter (+2 more)

### Community 24 - "Community 24"
Cohesion: 0.22
Nodes (10): code:bash (python3 << 'EOF'), code:block17 (MY_CUSTOM_HEADER=value), code:bash (npx tsx src/execute-row.ts), code:block22 (📊  Summary), code:block26 (Method: GET), code:block27 (Method: POST), Common Patterns, Pattern 1: GET with Pagination (+2 more)

### Community 25 - "Community 25"
Cohesion: 0.2
Nodes (10): 10. Phased migration plan, Phase 1.5 — Consolidation (HIGH PRIORITY, do before Phase 2), Phase 1.5a — Root-directory and test-tree reconciliation (§2b + §2c), Phase 1.5b — Domain triad consolidation (§2a), Phase 1 — Scaffold (zero-risk), Phase 2 — Move infrastructure into `core/` (medium risk), Phase 3 — Add new core building blocks (medium risk), Phase 4 — Move product-aware scaffolding into `lib/` (high risk) (+2 more)

### Community 26 - "Community 26"
Cohesion: 0.2
Nodes (10): 4a. API layer responsibility model (service vs helper vs POJO vs builder), code:typescript (export interface BaseRequestOptions {), code:block3 (test:           helper.create(buildItemCreate({ runId }))), Data flow for one CRUD operation, Quick decision table, Responsibility matrix, Shared option-shape pattern, The "dumb service" principle (+2 more)

### Community 27 - "Community 27"
Cohesion: 0.2
Nodes (10): code:typescript (// 1. Element exists), Conditional Selectors (5 selectors), Dropdown/Select Elements (17 selectors), Form Fields (12 selectors), Gap #3: Selector Verification Checklist, High-Risk Selectors (Require Manual Testing), MUST VERIFY Before Implementation, Panel/Modal Selectors (8 selectors) (+2 more)

### Community 28 - "Community 28"
Cohesion: 0.29
Nodes (8): Data Quality, Domain & Scope, Job, Learning Capture, Phrasing & Semantics, Source of Truth, step-changes.md, Validation Checklist

### Community 29 - "Community 29"
Cohesion: 0.25
Nodes (7): code:ts (import { test as base } from 'playwright-bdd';), code:ts (import { faker } from '@faker-js/faker';), Dependency Graph (what this agent produces and consumes), Memory, What NOT to save in memory, What to save in memory, Your Core Responsibilities

### Community 30 - "Community 30"
Cohesion: 0.25
Nodes (6): 1 Signature (the only correct form), 2 Custom parameter types, 3 Forbidden in step files, code:ts (import { createBdd } from 'playwright-bdd';), code:ts (import { defineParameterType } from 'playwright-bdd';), Step Rules

### Community 31 - "Community 31"
Cohesion: 0.25
Nodes (8): API Implementation (Data Creation/Setup), code:typescript (// API fixtures - in beforeEach() or @before hook), DATABASE Implementation (Data Validation), Detailed Fixture Mapping, Fixture Strategy Summary, Gap #2: Fixture Implementation Matrix, Summary by Type, UI Implementation (Form States, Assertions)

### Community 32 - "Community 32"
Cohesion: 0.25
Nodes (6): Action Items Summary, Before Playwright Implementation Starts, Conclusion, Executive Summary, Inventory Operations - Standardization Plan, Mapping to Original Gaps

### Community 33 - "Community 33"
Cohesion: 0.33
Nodes (6): Architecture & Design Pattern, code:typescript (export class ApiRequestBuilder {), DRY Principle: Single Source of Truth for Auth & Headers, Problem Solved, Separation of Concerns (architecture.md §4a), Solution: ApiRequestBuilder Class

### Community 34 - "Community 34"
Cohesion: 0.53
Nodes (6): Adding a New Endpoint, Adding Custom Header Logic, code:block13 (GET,/new-endpoint,INV-001,None,Description,X-User-Id; X-Webs), code:json ({), code:bash (npx tsx src/execute-row.ts 9  # row 9 = your new endpoint), Extending the Script

### Community 35 - "Community 35"
Cohesion: 0.4
Nodes (4): Memory, What NOT to save in memory, What to save in memory, Your Core Responsibilities

### Community 36 - "Community 36"
Cohesion: 0.4
Nodes (4): code:json ({"name": "Test_Item", "itemType": "RAW_MATERIAL", "defaultUn), CSV Format & Data Handling, CSV Structure, Request Body Handling

### Community 37 - "Community 37"
Cohesion: 0.5
Nodes (4): Configuration & Environment Variables, Configuration Flow, Environment Variable Mapping, No Hardcoded Values

### Community 38 - "Community 38"
Cohesion: 0.5
Nodes (4): 2c. Dual test trees: `tests/keychain-os/` vs `tests/os/`, Per-module overlap (OS only), Resolution shape, Subdirectories unique to one tree

### Community 39 - "Community 39"
Cohesion: 0.5
Nodes (4): 2b. Other root-directory blind spots, Per-file resolution for root `utils/`, The seven loose root directories, Why this is Phase 1.5 work, not Phase 4 work

### Community 42 - "Community 42"
Cohesion: 0.5
Nodes (4): code:block4 (intermediate/inventory-operations/), File Structure, Gap #6: Cross-References to Supporting Files, How to Use Each File

### Community 44 - "Community 44"
Cohesion: 0.67
Nodes (3): 2a. Retiring the overloaded word "fixture", Audit results — duplication is real and types are diverging, Three concepts hiding under one label

### Community 48 - "Community 48"
Cohesion: 0.67
Nodes (3): AdjustmentReasons (CRITICAL - No Values Enumerated), code:typescript (export enum AdjustmentReasons {), Gap #4: Missing Enum Values

### Community 49 - "Community 49"
Cohesion: 0.67
Nodes (3): code:typescript (// T-04: List filters in real-time), Gap #7: Validation Checkpoint Completeness, Vague Assertions (Originally Identified)

### Community 50 - "Community 50"
Cohesion: 0.67
Nodes (3): Already Resolved (Documented in step-change.md), Gap #5: Parameter Variants Needing Resolution, Not Covered (May Require Attention)

## Knowledge Gaps
- **259 isolated node(s):** `code:ts (import { test as base } from 'playwright-bdd';)`, `code:ts (import { faker } from '@faker-js/faker';)`, `What to save in memory`, `What NOT to save in memory`, `Dependency Graph (what this agent produces and consumes)` (+254 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Config` connect `Community 1` to `Community 0`, `Community 4`, `Community 5`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **What connects `code:ts (import { test as base } from 'playwright-bdd';)`, `code:ts (import { faker } from '@faker-js/faker';)`, `What to save in memory` to the rest of the system?**
  _259 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Should `Community 4` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._