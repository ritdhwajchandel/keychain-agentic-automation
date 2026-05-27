# Graph Report - keychain-e2egen  (2026-05-26)

## Corpus Check
- 36 files · ~32,144 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 438 nodes · 540 edges · 34 communities (27 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `afb006ee`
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

## God Nodes (most connected - your core abstractions)
1. `Architecture v2 — Proposed Restructure` - 19 edges
2. `executeUiRow()` - 15 edges
3. `API Test Script - Implementation Guide` - 15 edges
4. `executeRow()` - 11 edges
5. `ApiRequestBuilder` - 11 edges
6. `API Specification Verification & Validation Guide` - 9 edges
7. `Step Consolidation Changes Log` - 9 edges
8. `Gaps Identified` - 9 edges
9. `main()` - 8 edges
10. `loadConfig()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `main()` --calls--> `axios`  [INFERRED]
  temp/execute-url-row.ts → temp/magiclink.ts
- `executeUiRow()` --calls--> `ensureSession()`  [EXTRACTED]
  src/execute-ui-row.ts → src/auth/magic-link-auth.ts
- `logResponse()` --calls--> `isSuccessResponse()`  [EXTRACTED]
  src/execute-row.ts → src/api/client.ts
- `executeRow()` --calls--> `getCSVRow()`  [EXTRACTED]
  src/execute-row.ts → src/utils/csv-parser.ts
- `executeRow()` --calls--> `getCSVRowCount()`  [EXTRACTED]
  src/execute-row.ts → src/utils/csv-parser.ts

## Communities (34 total, 7 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.1
Nodes (43): executeRequest(), getErrorMessage(), isSuccessResponse(), RequestBuilderConfig, Config, loadConfig(), resolveAdminBaseUrl(), resolveLoginHost() (+35 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (42): API Test Script - Implementation Guide, Architecture & Design Pattern, Architecture References, code:bash (npx tsx src/execute-row.ts), code:bash (npx tsx src/execute-row.ts), code:block17 (📊  Summary), code:bash (npx tsx src/execute-row.ts 3), code:block19 (📡  Row 3: GET https://keychain-os-erp-uat.keychain.com/erp/i) (+34 more)

### Community 2 - "Community 2"
Cohesion: 0.07
Nodes (27): 11. Open questions to resolve before Phase 2, 12. Risks, 13. Success criteria, 1. Problem statement, 2. Why we are NOT keeping `shared/`, 2a. Retiring the overloaded word "fixture", 2b. Other root-directory blind spots, 2c. Dual test trees: `tests/keychain-os/` vs `tests/os/` (+19 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (27): 1. Create `docs/parameter-types.md`, 1. Step Definition Implementation Ambiguity, 2. Test Data Builder Coupling, 2. Update `docs/GHERKIN.md`, 3. Feature File Consistency, 3. Update `docs/step.md`, 4. Regex Pattern Specificity, 5. Cucumber Parameter Type Definition (+19 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (22): 1. Waits and Timing, 2.1 Negative assertions (asserting absence), 2.2 Error messages (expected vs found), 2. Assertions, 3. Locale, Currency, and Time Conventions, 4. Configuration, 5.1 First time, 5.2 Pre-PR step inventory (mandatory if you touched features or steps) (+14 more)

### Community 5 - "Community 5"
Cohesion: 0.1
Nodes (19): Changes Made, code:block1 (^an empty state is shown with a "(.+)" message$), code:block2 (an empty state is shown with a {emptyStateMessage}), code:block3 (an empty state is shown with a no results found message), code:block4 (^an empty state is shown with a (.+) message$), code:block5 (When I type an item name in the "Search inventory items" fie), code:block6 (I type {itemName} in the {fieldName} field), code:block7 (each tab shows only items of the corresponding type) (+11 more)

### Community 6 - "Community 6"
Cohesion: 0.1
Nodes (19): API Specification Verification & Validation Guide, code:bash (# Search for the endpoint), code:block2 (Row 2: POST /inventory/items), code:markdown (## Row N: {METHOD} {PATH}), code:markdown (## Row 2: POST /inventory/items), code:block5 (/inventory/items/{inventoryId}  ← inventoryId is a path para), code:block6 (GET /inventory/items?search=value&limit=10  ← search and lim), code:block7 (POST /inventory/items) (+11 more)

### Community 7 - "Community 7"
Cohesion: 0.1
Nodes (19): 1. Read steps.csv First, 2. Cross-Reference Feature Files, 3. Map Parameter Types to UI Elements, 4. Infer Selectors with Confidence, 5. Document Fixture Dependencies, 6. Specify Validation Checkpoints Concretely, 7. Handle Parameter Type Gaps, Capture Process (+11 more)

### Community 8 - "Community 8"
Cohesion: 0.12
Nodes (16): adminUrlMap, axios, { chromium }, cwd, _envFile, eq, fs, generateSession() (+8 more)

### Community 9 - "Community 9"
Cohesion: 0.12
Nodes (15): code:typescript (// Hypothetical code generator), code:python (with open('steps.csv') as f:), code:markdown (## Structural Validation Pass), code:block4, Commit References, Data Quality Risk, Example Failure Mode, Hidden Bugs (+7 more)

### Community 10 - "Community 10"
Cohesion: 0.13
Nodes (13): 1. No Explicit URL Paths in Step Definitions, 2. CSS/XPath Selectors Not Captured in Feature Files, 3. Fixture Dependencies Not Explicit in Steps, 4. Parameter Types Not Defined for Domain Values, 5. Login Required Not Documented, 6. Validation Checkpoints Vague, 7. DataTable Structures Undefined, 8. Parameterization Opportunities Missed (+5 more)

### Community 11 - "Community 11"
Cohesion: 0.25
Nodes (13): __dirname, __filename, loadEnv(), logMissingItem(), logResult(), main(), parseCSV(), parseCSVLine() (+5 more)

### Community 12 - "Community 12"
Cohesion: 0.24
Nodes (12): __dirname, ensureSessionIfNeeded(), featureTriggers, __filename, getFeatureType(), loadEnv(), main(), navigateAndInteract() (+4 more)

### Community 13 - "Community 13"
Cohesion: 0.17
Nodes (11): 1. Header Requirements Are Consistent Across All APIs, 2. Pagination Is Required But Under-specified in Gherkin, 3. Filter Combinations Are Complex But Not Fully Captured, 4. Lot/Inventory Relationship Is 1-to-Many but Not Explicitly Sequenced, 5. Item Type Enum Values Differ Between Steps and API, 6. Confidence Scores Reveal Information Gaps, API Extraction Patterns and Gaps, Key Patterns Discovered (+3 more)

### Community 14 - "Community 14"
Cohesion: 0.38
Nodes (10): buildAdminHeaders(), emailToSlug(), ensureSession(), fetchMagicLink(), getFreshSessionPath(), isSessionFresh(), navigateAndSaveSession(), resolveUserId() (+2 more)

### Community 16 - "Community 16"
Cohesion: 0.2
Nodes (10): Adding a New Endpoint, Adding Custom Header Logic, code:bash (npx tsx src/execute-row.ts 9  # row 9 = your new endpoint), code:bash (python3 << 'EOF'), code:block12 (MY_CUSTOM_HEADER=value), code:typescript (export interface Config {), code:typescript (case 'X-Custom-Header':), code:block15 (X-User-Id; X-Website; X-Custom-Header; X-Type-Id; X-Request-) (+2 more)

### Community 17 - "Community 17"
Cohesion: 0.2
Nodes (10): 4a. API layer responsibility model (service vs helper vs POJO vs builder), code:typescript (export interface BaseRequestOptions {), code:block3 (test:           helper.create(buildItemCreate({ runId }))), Data flow for one CRUD operation, Quick decision table, Responsibility matrix, Shared option-shape pattern, The "dumb service" principle (+2 more)

### Community 18 - "Community 18"
Cohesion: 0.2
Nodes (10): 10. Phased migration plan, Phase 1.5 — Consolidation (HIGH PRIORITY, do before Phase 2), Phase 1.5a — Root-directory and test-tree reconciliation (§2b + §2c), Phase 1.5b — Domain triad consolidation (§2a), Phase 1 — Scaffold (zero-risk), Phase 2 — Move infrastructure into `core/` (medium risk), Phase 3 — Add new core building blocks (medium risk), Phase 4 — Move product-aware scaffolding into `lib/` (high risk) (+2 more)

### Community 19 - "Community 19"
Cohesion: 0.29
Nodes (8): Data Quality, Domain & Scope, Job, Learning Capture, Phrasing & Semantics, Source of Truth, step-changes.md, Validation Checklist

### Community 20 - "Community 20"
Cohesion: 0.25
Nodes (7): code:ts (import { test as base } from 'playwright-bdd';), code:ts (import { faker } from '@faker-js/faker';), Dependency Graph (what this agent produces and consumes), Memory, What NOT to save in memory, What to save in memory, Your Core Responsibilities

### Community 21 - "Community 21"
Cohesion: 0.25
Nodes (8): 1. Smart Header Resolution, 2. Query Parameter Handling (GET requests), 3. Authentication (BASIC Auth), 4. URL Building, code:block6 (Path: /inventory/items), code:block7 (Authorization: Basic YWRtaW46YWRtaW4xMjM=), code:block8 (API_Path:     /inventory/items), Key Features & Behaviors

### Community 22 - "Community 22"
Cohesion: 0.25
Nodes (6): 1 Signature (the only correct form), 2 Custom parameter types, 3 Forbidden in step files, code:ts (import { createBdd } from 'playwright-bdd';), code:ts (import { defineParameterType } from 'playwright-bdd';), Step Rules

### Community 23 - "Community 23"
Cohesion: 0.4
Nodes (4): Memory, What NOT to save in memory, What to save in memory, Your Core Responsibilities

## Knowledge Gaps
- **211 isolated node(s):** `{ chromium }`, `fs`, `path`, `_rawEnv`, `_envFile` (+206 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `API Test Script - Implementation Guide` connect `Community 1` to `Community 16`, `Community 21`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Why does `Architecture v2 — Proposed Restructure` connect `Community 2` to `Community 17`, `Community 18`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `ApiRequestBuilder` connect `Community 15` to `Community 0`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **What connects `{ chromium }`, `fs`, `path` to the rest of the system?**
  _211 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._