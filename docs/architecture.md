# Architecture v2 — Proposed Restructure
> **Goal:** Separate framework infrastructure from product-aware scaffolding from tests, with each tier hoisted to the repo root so the path itself communicates the role.

NOTE: os/edge/360 are 3 different products
---

## 1. Problem statement

The current `shared/` directory is a flat grab-bag.

- `shared/config/` (infrastructure) sits beside `shared/factories/` (domain code).
- `shared/api/client.ts` (framework) sits beside `shared/api/services/example.service.ts` (consumer).
- `shared/pages/` exists but contains one example file — POM layering has no parent class, no reusable components, no per-product grouping.
- Identity headers (`x-user-id`, `x-type-id`, `x-user-type`) are baked into `playwright.config.ts` from env vars, locking a run to a single user.
- New contributors cannot answer: _"Is this file framework I shouldn't touch, or is it a place I extend?"_

Without a layering rule, every new test author makes that call independently, and the framework drifts toward a flat heap.

---

## 2. Why we are NOT keeping `shared/`

The first draft of this proposal nested `core/` and `framework/` inside `shared/`. That was wrong:

1. **`shared/` implies an opposite that doesn't exist.** Every directory in the repo is shared by something. The label carries no information.
2. **It contradicts the tier model.** If `core/` and `framework/` are tiers, they belong at the root. Nesting both under `shared/` says they're different from `tests/` in some unspecified way — but `tests/` is also shared (by the runner). The grouping is arbitrary.
3. **It adds a path segment with zero clarity gain.** `@shared/core/api/client` vs `@core/api/client` — extra hop, same meaning.
4. **It's a historical accident.** `shared/` typically appears in v1 as a "stuff used by tests" bucket and grows by accretion. There's no design rationale to preserve.

The rebuild hoists meaningful concepts to the root. No catch-all parent.

---

## 2a. Retiring the overloaded word "fixture"

The repo currently has both `shared/fixtures/` and a top-level `fixtures/` (14,500 lines). They mean different things. Going forward, **only one meaning of the word "fixture" survives**: the Playwright `test.extend<>()` pattern. Everything else gets renamed.

### Three concepts hiding under one label

| Today's name                                                   | Real concept                                      | v2 home                                     | Imports |
| -------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------- | ------- |
| `shared/fixtures/auth.ts`                                      | Playwright fixture (extends `test`)               | `core/fixtures/ui-fixture.ts`               | core    |
| `shared/fixtures/bdd.ts`                                       | Playwright fixture (BDD test instance)            | `core/fixtures/bdd.ts`                      | core    |
| `fixtures/session.setup.ts`                                    | Playwright auth setup (writes storage state)      | `core/fixtures/session.setup.ts`            | core    |
| `fixtures/seeders/*.seeder.ts`                                 | Bulk test-data setup (preconditions for features) | `lib/data/seeders/`                         | lib     |
| `fixtures/*.factory.ts`, `fixtures/api-factories.ts`           | API data factories (create/delete via HTTP)       | `lib/factories/`                            | lib     |
| `fixtures/*.fixture.ts` (UI helpers like `ensureVendorExists`) | Page-object methods or page helpers               | `lib/ui/pages/{product}/{module}/*.page.ts` | lib     |
| `fixtures/*.fixture.ts` (ad-hoc create/delete helpers)         | Belong with their domain factory                  | `lib/api/helpers/`                          | lib     |

After migration, the substring `fixture` appears in a path only when it refers to a Playwright `test.extend()` fixture.

### Audit results — duplication is real and types are diverging

Six domains have **three independent implementations** today (factory + seeder + fixture). One domain (documents) has **four**. Sampled in detail:

**Documents — 2,670 lines across 4 files:**

| File                                    | Lines | Type / Status enums                                                                                                                                                                                         |
| --------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared/factories/documents.factory.ts` | 604   | (typed payloads only)                                                                                                                                                                                       |
| `fixtures/documents.factory.ts`         | 675   | `DocumentStatus: 'Approved' \| 'In Review' \| 'Expired' \| 'EFFECTIVE' \| 'PENDING_UPLOAD'` (mixed case) · `DocumentType: 'CONTROLLED' \| 'VENDOR'` (2 values)                                              |
| `fixtures/seeders/documents.seeder.ts`  | 1,051 | `DocumentStatus: 'APPROVED' \| 'IN_REVIEW' \| 'PENDING_UPLOAD' \| 'EXPIRED' \| 'EFFECTIVE'` (all upper) · `DocumentType: 'CONTROLLED' \| 'VENDOR' \| 'GENERAL' \| 'OPERATIONAL' \| 'COMPLIANCE'` (5 values) |
| `fixtures/documents.fixture.ts`         | 340   | UI helpers + ad-hoc DELETE                                                                                                                                                                                  |

Two `DocumentStatus` enums disagree on capitalization (`'Approved'` vs `'APPROVED'`). Two `DocumentType` enums disagree on cardinality (2 vs 5 values). A test importing from one file gets one schema; a test importing from another gets a contradictory one. This is no longer "duplication we'll clean up later" — it's an active correctness hazard.

**Companies — 970 lines across 3 files:**

| File                                    | Lines | Surface                                                                                                          |
| --------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------- |
| `shared/factories/companies.factory.ts` | 256   | `CompanyFactory`, `UserAccessFactory`, `RoleFactory` (extend `BaseCrudFactory`); POSTs `/erp/companies`          |
| `fixtures/seeders/companies.seeder.ts`  | 714   | `CompaniesSeeder` class with domain-aware bulk seeding (golden vendor, 21-vendor bulk, etc.); also POSTs vendors |
| `fixtures/companies.fixture.ts`         | 293   | UI helpers + `createVendorInState` which POSTs to `/api/vendors` — a **different endpoint** from the factory     |

Three implementations of "create a vendor", hitting at least two different endpoints. Whichever one a given test imports determines what's actually tested.

**Full list of overlapping domains:**

| Domain       |            factory            |  seeder  |                   fixture                   | Total lines |
| ------------ | :---------------------------: | :------: | :-----------------------------------------: | ----------: |
| documents    |            ✓ (604)            | ✓ (1051) | ✓ + fixtures/documents.factory.ts (675+340) |       2,670 |
| workflows    | workflow-templates.factory.ts | ✓ (1136) |                  ✓ (1066)                   |     ~2,200+ |
| food-safety  |               ✓               | ✓ (1162) |                   ✓ (419)                   |     ~1,580+ |
| traceability |               ✓               | ✓ (942)  |                   ✓ (428)                   |     ~1,370+ |
| production   |               ✓               | ✓ (1096) |                   ✓ (460)                   |     ~1,556+ |
| cycle-count  |               ✓               | ✓ (911)  |                   ✓ (237)                   |     ~1,148+ |
| companies    |            ✓ (256)            | ✓ (714)  |                   ✓ (293)                   |       1,263 |
| purchasing   |   purchase-order.factory.ts   | ✓ (905)  |             po.fixture.ts (560)             |     ~1,465+ |
| inventory    |     items/skus/warehouses     | ✓ (1027) |    inventory-operations.fixture.ts (488)    |     ~1,515+ |

Total redundant code: **conservatively ~13k lines** that should reduce to ~4–5k once consolidated.

---

## 2b. Other root-directory blind spots

§2a focuses on `fixtures/` and `shared/factories/`, but the same drift pattern exists across several other loose root directories that the original draft of §4 silently dropped. Each is duplicated by a sibling inside `shared/`, so a move-as-is would either lose files or pick the wrong copy.

### The seven loose root directories

| Root dir                                 | Files                                                                                                                                                        | Sibling inside `shared/`                                                                  | Action                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [utils/](utils/)                         | 6 files, 261 lines (Magiclink, globalSetup, testUsers, emailGenerator, PackagingFormat, SignupFlow)                                                          | `shared/utils/keychain-os/` — contains Magiclink, globalSetup, testUsers, sessionPath     | **Duplicated triad.** Diff and pick the live copy before moving.                                                                                                                                                                                                                                                                                                        |
| [pages/keychain-os/](pages/keychain-os/) | 24 POM files                                                                                                                                                 | `shared/pages/keychain-os/` (+ `shared/pages/example.page.ts`, `shared/pages/inventory/`) | **Duplicated POM tree.** Same drift risk as the documents/companies factories.                                                                                                                                                                                                                                                                                          |
| [data/](data/)                           | `testUsers.csv`, `documents-fixtures.ts`, `documents-testdata.json`                                                                                          | partial overlap with `shared/data/` and `shared/assets/`                                  | CSV is a fixture asset; the `.ts`/`.json` files are inline test data.                                                                                                                                                                                                                                                                                                   |
| `types/`                                 | (referenced by `utils/Magiclink.ts` via `../types/user`)                                                                                                     | `shared/types/`                                                                           | Verify whether `types/` exists at root or is a stale import; consolidate to `core/types/`.                                                                                                                                                                                                                                                                              |
| [src/](src/)                             | 4 files: `src/pages/keychain-os/BasePage.ts`, `src/pages/keychain-os/helpers/{ModalHelper,ButtonHelper}.ts`, `src/shared/fixtures/keychain-os/po.fixture.ts` | None — `src/` is its own tree                                                             | **Dead code.** `grep` for imports of `src/*` or `@src/*` returns **zero consumers**. This is an abandoned earlier attempt at a `BasePage` + helper layer. Either harvest `BasePage.ts`/`ModalHelper.ts`/`ButtonHelper.ts` into `core/ui/base-page.ts` and `core/ui/actions.ts` (if they're better than what Phase 3 would write from scratch) or delete the whole tree. |
| [helpers/](helpers/)                     | `dropdown.helper.ts` (a `selectFirstDropdownOption(page)` utility)                                                                                           | None                                                                                      | **Live, 5 consumers** (all in `tests/keychain-os/*.spec.ts`). Belongs in `core/ui/actions.ts` — fits the slot v2 §4 reserves ("safe-click, safe-fill, wait-for-stable"). Move it there in Phase 3 alongside the other action helpers.                                                                                                                                   |
| [shared/http/](shared/http/)             | `client.ts` (an `HttpClient` class wrapping `APIRequestContext`) + `crud-runner.ts`                                                                          | Competes with `shared/api/client.ts` and the in-progress `core/api/client.ts`             | **Dead code.** `grep` for `shared/http` returns **zero consumers**. A third HTTP client implementation no one is using. Delete during Phase 1.5; do NOT migrate. If `crud-runner.ts` has logic worth keeping, fold it into `BaseCrudFactory` first.                                                                                                                     |

### Per-file resolution for root `utils/`

| File                                                 | Real concept                                                                                                                    | v2 home                                                                                                      | Notes                                                                                                                                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [utils/emailGenerator.ts](utils/emailGenerator.ts)   | Pure helper, no product coupling                                                                                                | `core/utils/random.ts`                                                                                       | Fold into the slot v2 §4 already reserves for "faker wrappers with runId prefix".                                                                                                                             |
| [utils/globalSetup.ts](utils/globalSetup.ts)         | Playwright `globalSetup` hook                                                                                                   | `core/fixtures/session.setup.ts`                                                                             | **Reconcile with `shared/utils/keychain-os/globalSetup` first** — [playwright.config.ts:49](playwright.config.ts#L49) points at the `shared/` copy; the root copy may be dead. Verify before deleting either. |
| [utils/Magiclink.ts](utils/Magiclink.ts)             | Auth API call to `admin.keychain.com`; **uses `axios`** (violates "no separate HTTP client" — [CLAUDE.md](CLAUDE.md), STACK.md) | `lib/api/helpers/auth/magic-link.ts`                                                                         | Port off `axios` onto `core/api/client.ts` during the move. Same reconciliation needed against `shared/utils/keychain-os/Magiclink.ts`.                                                                       |
| [utils/testUsers.ts](utils/testUsers.ts)             | CSV loader for test-user fixtures                                                                                               | `lib/data/test-users.ts` (+ CSV → `lib/data/files/test-users.csv`)                                           | Reconcile against `shared/utils/keychain-os/testUsers.ts`.                                                                                                                                                    |
| [utils/PackagingFormat.ts](utils/PackagingFormat.ts) | Wraps `PackagingPage` POM methods                                                                                               | **Delete** — absorb into `lib/ui/pages/os/packaging/packaging.page.ts` as a `completePackagingStep()` method | Same "UI helpers pretending to be utilities" anti-pattern §2a calls out for fixtures.                                                                                                                         |
| [utils/SignupFlow.ts](utils/SignupFlow.ts)           | Wraps `SignupPage` POM methods                                                                                                  | **Delete** — absorb into `lib/ui/pages/os/signup/signup.page.ts`                                             | Same reasoning.                                                                                                                                                                                               |

### Why this is Phase 1.5 work, not Phase 4 work

Moving `pages/keychain-os/` and `shared/pages/keychain-os/` into `lib/ui/pages/os/` without first diffing them carries the same correctness hazard as the documents factory split: two POMs for the same screen with diverging locators means whichever import a test picks decides what's actually tested. The dual `globalSetup` is even sharper — only one is wired into `playwright.config.ts`, so the other has been silently rotting and may already be broken.

Add these to the Phase 1.5 consolidation tracker alongside the 9 domain triads.

---

## 2c. Dual test trees: `tests/keychain-os/` vs `tests/os/`

Both [tests/keychain-os/](tests/keychain-os/) and [tests/os/](tests/os/) exist today, each containing the same OS module subdirectories. §4 lists only `tests/os/` as the v2 home — the migration plan would silently strand `tests/keychain-os/` unless we treat this as the same kind of drift as the factory/POM triads.

This is arguably the **highest-risk** duplication in the repo: when two specs claim to test the same module, divergence means they assert different things, and CI runs both as if they were complementary.

### Per-module overlap (OS only)

| Module       |    `tests/keychain-os/` specs    |   `tests/os/` specs   | Status                                              |
| ------------ | :------------------------------: | :-------------------: | --------------------------------------------------- |
| purchasing   |                3                 |           2           | Both populated — needs per-spec diff                |
| traceability |                2                 |           1           | Both populated                                      |
| production   |                2                 |           1           | Both populated                                      |
| food-safety  |                1                 |           1           | Both populated                                      |
| documents    |                1                 |           1           | Both populated                                      |
| companies    |                1                 |           1           | Both populated                                      |
| workflows    |                1                 |           1           | Both populated                                      |
| cycle-count  |                1                 |           1           | Both populated                                      |
| inventory    | 1 (named `inventory-operations`) | 2 (named `inventory`) | **Name mismatch** — same module, different dir name |

### Subdirectories unique to one tree

- **Only in `tests/keychain-os/`:** `demo-flow/` (10 specs — appears to be the demo/walkthrough suite), `ui-verification/` (2 specs — narrow dashboard-state assertions).
- **Only in `tests/os/`:** `bills/`, `clients/`, `so/` (sales orders), `onboarding/`, `crud-workflows.spec.ts` (root-level spec).

Neither tree is a subset of the other. Wholesale deletion of either loses real coverage.

### Resolution shape

1. **Per-module:** diff the spec pair, decide which is canonical (or whether they're testing different scenarios and should both keep but be renamed for clarity), pick one of: keep both with distinct names under `tests/os/{module}/`, or delete the loser.
2. **`tests/keychain-os/demo-flow/`** → relocate to `tests/os/demo-flow/` (or, if these are end-to-end smokes spanning multiple modules, `tests/cross-product/os-demo/`).
3. **`tests/keychain-os/ui-verification/`** → fold each spec into the relevant `tests/os/{module}/` directory; the name "ui-verification" is not a module.
4. **`tests/keychain-os/inventory-operations/` vs `tests/os/inventory/`** → reconcile to a single name. Pick `tests/os/inventory/` (matches `features/os/inventory/`).
5. After consolidation, `tests/keychain-os/` is empty — delete it. Update any `playwright.config.ts` `testDir` or BDD `steps:` globs that referenced it.

This work belongs in Phase 1.5 alongside §2a/§2b reconciliations — moving the trees as-is in Phase 4 would entrench the drift inside the new `tests/os/` directory.

---

## 3. Three-tier model

| Tier                        | Root     | Owns                        | Change frequency    | Imports allowed      |
| --------------------------- | -------- | --------------------------- | ------------------- | -------------------- |
| **1 — Infrastructure**      | `core/`  | QA lead / framework owner   | Rarely (weeks)      | nothing else in repo |
| **2 — Product scaffolding** | `lib/`   | Module owners (per product) | Occasionally (days) | `core/` only         |
| **3 — Specs**               | `tests/` | Test authors                | Constantly          | `core/` + `lib/`     |

**Layering rule:** lower tier may never import from a higher tier. Enforced via ESLint `no-restricted-imports` (§7).

---

## 4. Target directory tree

```
keychain-e2e/
src/
├── core/                              ← TIER 1 — infrastructure
|    │   ├── api/
|    │   │   ├── client.ts                  ← from shared/api/client.ts
|    │   │   ├── http-error.ts              ← typed API error classes
|    │   │   ├── retry.ts                   ← retry-with-backoff policy
|    │   │   └── interceptors.ts            ← request/response logging hooks
|    │   ├── ui/
|    │   │   ├── base-page.ts               ← parent class for every POM
|    │   │   ├── base-component.ts          ← parent for reusable widgets
|    │   │   ├── actions.ts                 ← safe-click, safe-fill, wait-for-stable
|    │   │   └── locators.ts                ← role-first locator helpers
|    │   ├── fixtures/
|    │   │   ├── base.ts                    ← merged: api + ui + auth + logger
|    │   │   ├── api-fixture.ts             ← `apiClient` fixture
|    │   │   ├── ui-fixture.ts              ← from shared/fixtures/auth.ts
|    │   │   └── bdd.ts                     ← from shared/fixtures/bdd.ts
|    │   ├── schema/
|    │   │   └── validator.ts               ← from shared/api/validate.ts
|    │   ├── config/
|    │   │   ├── environment.ts             ← from shared/config/environment.ts
|    │   │   └── env-loader.ts              ← dotenv loading isolated
|    │   ├── reporting/
|    │   │   ├── logger.ts                  ← Allure-aware step logger
|    │   │   └── attach.ts                  ← screenshot/JSON attachment helpers
|    │   ├── utils/                         ← from shared/utils/
|    │   │   ├── retry.ts
|    │   │   ├── wait.ts
|    │   │   ├── random.ts                  ← faker wrappers with runId prefix
|    │   │   ├── tags.ts
|    │   │   └── time.ts
|    │
|    ├── lib/                               ← TIER 2 — product-aware scaffolding
|    │   ├── api/
|    │   │   ├── services/                  ← from shared/api/services/
|    │   │   │   ├── os/
|    │   │   │   ├── edge/
|    │   │   │   └── 360/
|    │   │   ├── helpers/                   ← from shared/api/helpers/
|    │   │   │   ├── os/
|    │   │   │   ├── edge/
|    │   │   │   └── 360/
|    │   │   └── data/                      ← API-related test data (request/response POJOs + builders)
|    │   │       ├── pojo/                  ← Response shapes from APIs
|    │   │       │   ├── os/
|    │   │       │   │   └── inventory/
|    │   │       │   │       ├── index.ts   ← barrel export
|    │   │       │   │       └── items.ts   ← Entity types: ItemCreateRequest, Item, ItemListResponse
|    │   │       │   ├── edge/
|    │   │       │   └── 360/
|    │   │       ├── builders/              ← Typed test-data generators (no HTTP)
|    │   │       │   ├── os/
|    │   │       │   │   └── inventory/
|    │   │       │   │       ├── index.ts   ← barrel export
|    │   │       │   │       └── items.ts   ← buildItemCreate(), buildItemUpdate(), newRunId()
|    │   │       │   ├── edge/
|    │   │       │   └── 360/
|    │   │       └── schemas/               ← from shared/data/schemas/
|    │   ├── ui/
|    │   │   ├── pages/                     ← real POMs grouped by product
|    │   │   │   ├── os/
|    │   │   │   ├── edge/
|    │   │   │   └── 360/
|    │   │   └── components/                ← cross-product widgets
|    │   │       ├── data-table.ts
|    │   │       ├── modal.ts
|    │   │       └── dropdown.ts
|    └── tests/                             ← TIER 3 — specs + step definitions
|        ├── os/
|        │   └── {module}/                  ← e.g. inventory, purchasing, food-safety
|        │       ├── api/                   ← API spec files (.spec.ts) for this module
|        │       │   └── {entity}.crud.spec.ts
|        │       └── bdd-steps/             ← BDD step definitions (.steps.ts) for this module
|        │           └── {feature}.steps.ts
|        ├── edge/                          ← same {module}/{api,bdd-steps}/ shape
|        ├── 360/                           ← same shape
|        ├── common/                        ← shared/cross-cutting flows (auth, smoke)
|        │   └── {feature}/{api,bdd-steps}/
|        ├── cross-product/                 ← flows that span multiple products
|        │   └── {flow}/{api,bdd-steps}/
|        ├── config/
|        └── api-example/
|    
├── features/                          ← Gherkin, PM-owned, unchanged
├── scripts/                           ← CI / tooling, unchanged
├── docs/
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

No `shared/`. No grouping parents. Each top-level directory is a meaningful concept.

---

## 4a. API layer responsibility model (service vs helper vs POJO vs builder)

The `lib/api/` tree is split into four sub-layers with a strict responsibility boundary. Drift across this boundary is the single most common source of API-test rot — backend quirks (header injection, envelope unwrapping, param filtering) leak into services, services leak into tests, and the layering stops paying for itself. This section pins down what each sub-layer owns.

### Responsibility matrix

| Sub-layer   | Path                                                      | Responsibility             | MUST do                                                                                                                                                      | MUST NOT do                                                                         |
| ----------- | --------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| **POJO**    | `lib/api/data/pojo/{product}/{module}/{entity}.ts`        | API contract types         | Define request/response interfaces and enums; export from entity file                                                                                        | Contain default values, builders, or logic                                          |
| **Builder** | `lib/api/data/builders/{product}/{module}/{entity}.ts`    | Test data generation       | Pure functions using faker; accept option object for overrides; return POJO-typed payloads                                                                   | Make HTTP calls; import Playwright; call `expect()`                                 |
| **Service** | `lib/api/services/{product}/{module}/{entity}.service.ts` | HTTP transport — dumb pipe | Build URL + verb; pass payload/params/options through verbatim; return raw `ApiResponse`                                                                     | Filter params, merge headers, unwrap envelopes, throw on status, validate, poll     |
| **Helper**  | `lib/api/helpers/{product}/{module}/{entity}.helper.ts`   | Test-facing orchestration  | Filter undefined params; merge required headers; unwrap response envelopes; provide convenience methods (`findById`, `createOrReactivate`); apply `raw` flag | Define payload shapes (use POJOs); generate test data (use builders)                |
| **Test**    | `tests/{product}/{module}/{entity}.{type}.spec.ts`        | Spec                       | Instantiate `{Entity}Helper(api)`; chain `ApiResponseAssertions`; use `AssertionLibrary` for non-response values                                             | Instantiate `{Entity}Service` directly; build payloads inline; manipulate envelopes |

### The "dumb service" principle

Services are intentionally trivial — every method is one or two lines. If a service method is doing anything beyond `return this.api.{verb}(url, options)`, that logic belongs in the helper.

**Service red flags:**

- A `filterUndefined()` or similar param-cleaning helper inside the service file
- A `mergeHeaders()` / `ADMIN_HEADERS` constant — role-aware auth is the helper's job
- An `unwrap()` method that pulls `.payload.X` out of the response
- Any `expectStatus()`, `expect()`, or assertion call
- A polling loop, retry-with-condition, or `if (response.status === ...)` branch

When you see one of these in a service, move it up to the helper. The service should be one-liners only.

### The "smart helper" principle

Helpers are the only test-facing surface. They absorb every backend quirk so each spec reads like a domain script, not a transport script.

**Helper responsibilities (real examples from this repo):**

1. **Param filtering** — `ItemsHelper.list()` accepts `queryParams?: Record<string, ... | undefined>` and strips undefined values before calling `service.list()`. The service receives a clean `Record<string, string | number | boolean>`.

2. **Header injection** — `PixelIdsHelper.createOrReactivate()` merges `x-user-roles: ADMIN` into request options before calling `service.create()`. The service never knows about ADMIN.

3. **Envelope unwrapping** — `ContentRequestHelper.create()` calls `service.create()`, asserts 2xx, then returns `res.json().payload.contentRequest`. The service returns the raw envelope; tests see the inner object.

4. **Convenience methods** — `ItemsHelper.findById()` calls `this.list()` (DRY — reuses the helper's own param filtering) and finds the matching row. Hides the list-and-filter dance from tests.

5. **Raw flag** — `ItemsHelper.get(id, { raw: true })` flips the `raw` flag in request options so the underlying client returns the response without throwing on non-2xx. Useful for testing known-quirk endpoints (e.g., archived items returning 400).

### Shared option-shape pattern

To keep helper method signatures consistent, define a `BaseRequestOptions` interface once per entity helper and extend it for methods that need extras:

```typescript
export interface BaseRequestOptions {
  requestOptions?: RequestOptions;
  raw?: boolean;
}

export type CreateItemOptions = BaseRequestOptions;
export type GetItemOptions = BaseRequestOptions;
export type UpdateItemOptions = BaseRequestOptions;

export interface ListItemsOptions extends BaseRequestOptions {
  queryParams?: HelperQueryParams;
}
```

This avoids duplicate `requestOptions?: RequestOptions` declarations on every method's options interface, and keeps the `raw` flag uniformly available.

### Data flow for one CRUD operation

```
test:           helper.create(buildItemCreate({ runId }))
                  │
                  ▼
helper.create:  service.create(payload, buildRequestOptions(opts))
                  │
                  ▼
service.create: api.post('inventory/items', { data: payload, ...options })
                  │
                  ▼
ApiClient:      Playwright APIRequestContext → real HTTP
                  │
                  ▼
service.create: returns ApiResponse<Item>  (unchanged)
                  │
                  ▼
helper.create:  returns ApiResponse<Item>  (unchanged — chainable)
                  │
                  ▼
test:           res.expectStatus([200, 201]).expectJsonPath('$.name', ...)
```

The service touches the request and response on the way through but adds no semantics. All semantics live in helper + test.

### When to use a helper convenience method vs raw `service.X`

Tests should **never** call `service.X` directly. If you find yourself wanting to:

- **Pre-process the request** (filter params, add headers, transform payload) → use or extend the helper method
- **Post-process the response** (unwrap envelope, extract id, find by predicate) → use or extend the helper method
- **Orchestrate multiple calls** (create-then-reactivate, create-and-poll) → add a new helper convenience method

The presence of a service-direct call in a spec is a code smell — open the helper and add the missing convenience method instead.

### Quick decision table

| You want to…                                       | Add it to…                         |
| -------------------------------------------------- | ---------------------------------- |
| Define a new endpoint's request body shape         | POJO (`{entity}.ts`)               |
| Generate randomized test data for a payload        | Builder (`{entity}.ts`)            |
| Call a new endpoint (POST/GET/PUT/DELETE)          | Service method (one-liner)         |
| Filter/clean params before the call                | Helper method                      |
| Inject auth or role headers                        | Helper method                      |
| Unwrap an envelope response                        | Helper method                      |
| Combine multiple service calls (create + activate) | Helper convenience method          |
| Assert on response status/body                     | Test (via `ApiResponseAssertions`) |
| Assert on extracted values                         | Test (via `AssertionLibrary`)      |

---

## 5. Layer ownership matrix

| Component                                                    | Root     | Owner                 | Notes                                                                                                              |
| ------------------------------------------------------------ | -------- | --------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `ApiClient`                                                  | `core/`  | QA lead               | Public API stable. Breaking changes need RFC.                                                                      |
| `BasePage`, `BaseComponent`                                  | `core/`  | QA lead               | Every POM extends.                                                                                                 |
| `validator.ts` (Ajv)                                         | `core/`  | QA lead               | One validator, all tests.                                                                                          |
| `Logger` / step wrapper                                      | `core/`  | QA lead               | Tied to Allure reporter.                                                                                           |
| `environment.ts`                                             | `core/`  | QA lead               | Env loading is infrastructure.                                                                                     |
| `fixtures/base.ts`                                           | `core/`  | QA lead               | The fixture every test inherits.                                                                                   |
| Services (`lib/api/services/`)                               | `lib/`   | Product module owner  | Transport only; one per endpoint group.                                                                            |
| Helpers (`lib/api/helpers/`)                                 | `lib/`   | Product module owner  | Test-facing orchestration.                                                                                         |
| Page objects (`lib/ui/pages/{product}/`)                     | `lib/`   | Product module owner  | Extend `BasePage`.                                                                                                 |
| UI components (`lib/ui/components/`)                         | `lib/`   | Cross-product council | One implementation, many consumers.                                                                                |
| POJOs / schemas (`lib/data/`)                                | `lib/`   | API contract owner    | Source of truth for response shape.                                                                                |
| Test data builders (`lib/data/builders/`)                    | `lib/`   | Product module owner  | Faker + domain rules; no HTTP.                                                                                     |
| Factories (`lib/factories/`)                                 | `lib/`   | Per entity            | Existing pattern, relocates without content change.                                                                |
| API specs (`tests/{product}/{module}/api/`)                  | `tests/` | Test author           | `.spec.ts` files for API CRUD/behaviour suites.                                                                    |
| BDD step definitions (`tests/{product}/{module}/bdd-steps/`) | `tests/` | Test author           | Step definitions live with the specs they support; reusable steps go in `tests/common/` or `tests/cross-product/`. |
| Specs (`tests/`)                                             | `tests/` | Test author           | Imports from `core/` and `lib/` only.                                                                              |

---

## 6. Architectural gaps this restructure closes

1. **No `BasePage` parent class.** `core/ui/base-page.ts` provides `goto()`, `waitForReady()`, `expectVisible()`, `attachScreenshot()` — every future POM inherits, never reinvents.
2. **No reusable UI components.** `lib/ui/components/` centralizes `DataTable`, `Modal`, `Dropdown`. One implementation, every page consumes.
3. **No test-data builders separate from factories.** Current factories conflate "build payload" with "run 8-step CRUD suite". `lib/data/builders/` exposes payload generation independently — direct API tests can reuse it without inheriting the test workflow.
4. **No structured logging / step wrapping.** `core/reporting/logger.ts` provides `logger.step('name', async () => …)` that wraps Allure automatically.
5. **No retry/wait policy centralization.** `core/api/retry.ts` + `core/utils/wait.ts` give one place to tune flake handling.
6. **Identity baked into project config.** Today `x-user-id` etc. come from env vars in `playwright.config.ts:60-107`, locking a run to one user. `core/fixtures/api-fixture.ts` will accept a user descriptor at fixture instantiation, unlocking multi-user/role tests.
7. **POMs ungrouped by product.** Current `shared/pages/` is flat. New: `lib/ui/pages/{os,edge,360}/`.
8. **Path aliases mislead.** Today `@shared/*` covers everything from config to factories. New aliases (`@core/*`, `@lib/*`) make the tier visible at every import.

---

## 7. TypeScript path aliases

```jsonc
{
  "compilerOptions": {
    "paths": {
      "@core/*": ["core/*"],
      "@lib/*": ["lib/*"],

      // Deprecated during migration only — removed in Phase 6:
      "@shared/*": ["shared/*"],
      "@fixtures/*": ["core/fixtures/*"],
      "@pages/*": ["lib/ui/pages/*"],
    },
  },
  "include": [
    "tests/**/*.ts",
    "core/**/*.ts",
    "lib/**/*.ts",
    "playwright.config.ts",
    ".features-gen/**/*.ts",
  ],
}
```

Two aliases post-migration. No `@shared/*`.

---

## 8. ESLint enforcement of layering

```js
// eslint.config.mjs
{
  files: ['core/**/*.ts'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        { group: ['@lib/*', '../../lib/*', '../../../lib/*'],
          message: 'core/ may not import from lib/ — invert the dependency.' },
        { group: ['../../tests/*', '../../../tests/*'],
          message: 'core/ may not import from tests/.' }
      ]
    }]
  }
},
{
  files: ['lib/**/*.ts'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        { group: ['../../tests/*', '../../../tests/*'],
          message: 'lib/ may not import from tests/.' }
      ]
    }]
  }
}
```

`tests/` has no extra restrictions.

---

## 9. Where to put new code (post-migration)

| I need to…                                     | Put it in…                                                                                     |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Add a new HTTP method to the client            | `core/api/client.ts`                                                                           |
| Add a new wait/retry helper                    | `core/utils/`                                                                                  |
| Add a new fixture used by all tests            | `core/fixtures/base.ts`                                                                        |
| Add a logger/reporting helper                  | `core/reporting/`                                                                              |
| Add a page object for OS                       | `lib/ui/pages/os/{module}/{page}.page.ts`                                                      |
| Add a reusable UI widget                       | `lib/ui/components/{widget}.ts`                                                                |
| Add an API service for an Edge endpoint        | `lib/api/services/edge/{domain}.service.ts`                                                    |
| Add a test-data builder                        | `lib/data/builders/{entity}.builder.ts`                                                        |
| Add a POJO + response schema                   | `lib/data/pojo/{product}/` + `lib/data/schemas/{product}/`                                     |
| Add a CRUD factory                             | `lib/factories/{entity}.factory.ts`                                                            |
| Add a bulk seed for feature-file preconditions | `lib/data/seeders/{module}.seeder.ts`                                                          |
| Add a Playwright `test.extend()` fixture       | `core/fixtures/{name}-fixture.ts`                                                              |
| Add a module-scoped BDD step                   | `tests/{product}/{module}/bdd-steps/{feature}.steps.ts`                                        |
| Add a reusable BDD step (cross-module)         | `tests/common/{feature}/bdd-steps/{topic}.steps.ts` or `tests/cross-product/{flow}/bdd-steps/` |
| Write an OS inventory API test                 | `tests/os/inventory/api/{entity}.crud.spec.ts`                                                 |
| Write an OS inventory BDD test                 | `tests/os/inventory/bdd-steps/{feature}.steps.ts`                                              |
| Write a Gherkin scenario                       | `features/{product}/{module}/{feature}.feature`                                                |

**Naming guardrails:**

- `*.page.ts` lives only in `lib/ui/pages/`. Never in `lib/factories/`, `lib/data/`, or anywhere else.
- `*.factory.ts` lives only in `lib/factories/`. UI helpers that pretend to be factories (like today's `fixtures/companies.fixture.ts`) get split: UI part → page, API part → factory.
- `*.seeder.ts` lives only in `lib/data/seeders/`. A seeder orchestrates multiple factories to set up a complete feature precondition (e.g., "21 vendors + 9 clients").
- The word "fixture" appears in a filename only when the file extends Playwright's `test` object via `test.extend<>()`. No exceptions.

---

## 10. Phased migration plan

Each phase is one PR. Phases are independent — repo works at every stop point.

### Phase 1 — Scaffold (zero-risk)

- Create empty `core/` and `lib/` trees at the repo root with `.gitkeep` files.
- Add `@core/*` and `@lib/*` to `tsconfig.json` paths.
- Add new dirs to `tsconfig.json` `include`.
- Land this doc.
- **Exit:** new directories exist, no behavior change, no files moved.

### Phase 1.5 — Consolidation (HIGH PRIORITY, do before Phase 2)

Phase 1.5 is the entire pre-migration consolidation effort. It splits into two parallelizable sub-phases — **1.5a is lower-risk and can be done first by a single owner; 1.5b is high-effort and parallelizes across the 9 domain owners.** Phase 4 cannot begin until both exit.

---

#### Phase 1.5a — Root-directory and test-tree reconciliation (§2b + §2c)

Resolve all the loose root directories and the dual test trees. Lower-risk than 1.5b because each item is either a dead-code deletion or a 1:1 file pick. Can be done by one engineer in one or two PRs.

**Dead-code deletions** (verify zero consumers first, then delete):

- `shared/http/` — `client.ts` + `crud-runner.ts`, zero importers. Delete; do NOT migrate.

**Duplicate-triad reconciliation** (diff, pick live copy, delete dead one):

- root `utils/` vs `shared/utils/keychain-os/` for `Magiclink.ts`, `globalSetup.ts`, `testUsers.ts`. The copy referenced by [playwright.config.ts:49](playwright.config.ts#L49) is the seed for `globalSetup`; verify which Magiclink/testUsers each test path actually imports.
- root `pages/keychain-os/` (24 files) vs `shared/pages/keychain-os/` per-POM. For each duplicated screen, pick the canonical locator set and delete the other.
- Verify whether root `types/` exists; if so, diff against `shared/types/`.

**UI-helper folding** (move-and-absorb):

- Fold [utils/PackagingFormat.ts](utils/PackagingFormat.ts) and [utils/SignupFlow.ts](utils/SignupFlow.ts) into their respective POMs as page methods.
- [helpers/dropdown.helper.ts](helpers/dropdown.helper.ts) stays in place for now (5 live consumers in `tests/keychain-os/*.spec.ts`); it will move to `core/ui/actions.ts` in Phase 3.

**Test-tree consolidation** (§2c):

- Per-module: diff each `tests/keychain-os/{module}/*.spec.ts` against `tests/os/{module}/*.spec.ts`. Pick canonical or rename and keep both.
- Move `tests/keychain-os/demo-flow/` (10 specs) and `tests/keychain-os/ui-verification/` (2 specs) into appropriate `tests/os/` subdirs.
- Reconcile `tests/keychain-os/inventory-operations/` → `tests/os/inventory/` (the name `inventory` matches `features/os/inventory/`).
- Delete `tests/keychain-os/` once empty. Update [playwright.config.ts](playwright.config.ts) `testDir` / BDD `steps:` globs that referenced it.

**`USER_AGENT` consolidation** (called out in passing — see §2b):

- The string `Mozilla/5.0 (Macintosh; …)` appears as a local `const` in 3 files (`shared/constants/http.ts`, `utils/Magiclink.ts`, `shared/utils/keychain-os/Magiclink.ts`). After the dual-Magiclink reconciliation above, the single surviving Magiclink imports from `shared/constants/http.ts` (→ `core/constants/http.ts` in Phase 2).

**Exit:** `shared/http/`, root `types/` (if present), and `tests/keychain-os/` no longer exist. Each duplicated triad has exactly one survivor. No `axios` import remains in the repo. `USER_AGENT` exists in exactly one file.

---

#### Phase 1.5b — Domain triad consolidation (§2a)

The root `fixtures/` directory (14,500 lines) and `shared/factories/` have overlapping implementations that have already drifted (see §2a). Move-as-is would entrench the drift in the new tree.

For each of the 9 overlapping domains (documents, workflows, food-safety, traceability, production, cycle-count, companies, purchasing, inventory):

1. **Diff the type definitions.** Surface every divergence (capitalization, cardinality, field names) between the factory's, the seeder's, and the fixture's types. Pick the correct one based on the actual API contract (Swagger source of truth, or the active production endpoint).
2. **Identify the API surface used by each.** Documents posts to `/api/documents` in one file but `/erp/documents` in another? Pin down which is correct.
3. **Decide the consolidated shape:**
   - One **factory** (`lib/factories/{entity}.factory.ts`) — CRUD primitives, extends `BaseCrudFactory`.
   - One **seeder** (`lib/data/seeders/{module}.seeder.ts`) — domain-aware bulk setup; **delegates to factories**, does not duplicate their POSTs.add only if required not a general practice to add else we can handle using lib/api/helpers
   - One **page object** (`lib/ui/pages/os/{module}/{module}.page.ts`) — absorbs all the UI helpers currently in `fixtures/*.fixture.ts`.
4. **Delete the losers.** Once the consolidated triad exists, delete the redundant files. This phase reduces ~13k lines to ~4–5k.
5. **Document the migration in a TRACKER.md** (one row per domain, status: pending / consolidating / done) so the work can be parallelized across owners.

This phase is high-effort but unblocks everything downstream. Skipping it means Phase 4 just relocates the divergence into `lib/` and we're worse off — same problem, new tree.

**Exit:** each of the 9 domains has exactly one factory, one seeder, one page object. The substring `fixture` survives only in `core/fixtures/`.

### Phase 2 — Move infrastructure into `core/` (medium risk)

Use `git mv` for every move to preserve blame.

- `shared/api/client.ts` → `core/api/client.ts`
- `shared/api/validate.ts` → `core/schema/validator.ts`
- `shared/config/` → `core/config/`
- `shared/constants/` → `core/constants/`
- `shared/utils/` → `core/utils/`
- `shared/types/` → `core/types/`
- `shared/fixtures/auth.ts` → `core/fixtures/ui-fixture.ts`
- `shared/fixtures/bdd.ts` → `core/fixtures/bdd.ts`

Update imports project-wide:

- `@shared/config` → `@core/config`
- `@shared/constants` → `@core/constants`
- `@shared/utils` → `@core/utils`
- `@fixtures/auth` → `@core/fixtures/ui-fixture`

**Exit:** `core/` populated, test count unchanged, all suites green.

### Phase 3 — Add new core building blocks (medium risk)

- Write `core/ui/base-page.ts`, `core/ui/base-component.ts`, `core/ui/actions.ts`
- Write `core/reporting/logger.ts` (Allure step integration)
- Write `core/api/retry.ts`, `core/api/http-error.ts`
- Write `core/utils/wait.ts`
- Write `core/fixtures/base.ts` — the merged fixture
- Refactor `shared/pages/example.page.ts` to extend `BasePage`, then move to `lib/ui/pages/example.page.ts` in Phase 4.

**Exit:** new infrastructure available, no existing tests change.

### Phase 4 — Move product-aware scaffolding into `lib/` (high risk)

Assumes Phase 1.5 already consolidated the duplicates.

- `shared/api/services/` → `lib/api/services/`
- `shared/api/helpers/` → `lib/api/helpers/`
- `shared/data/` → `lib/data/`
- `shared/factories/` → `lib/factories/` (post-consolidation, one file per domain)
- `shared/pages/` → `lib/ui/pages/`
- `shared/assets/` → `lib/data/files/` (renamed from `fixtures/` to avoid the F-word)
- `fixtures/seeders/` → `lib/data/seeders/` (post-consolidation)

After Phase 1.5 the root `fixtures/` directory is already empty except for `session.setup.ts` (→ `core/fixtures/`). Delete it.

Also move the survivors of the §2b reconciliation:

- `utils/emailGenerator.ts` → `core/utils/random.ts`
- `utils/globalSetup.ts` (or its `shared/` twin, whichever survives Phase 1.5) → `core/fixtures/session.setup.ts`
- `utils/Magiclink.ts` → `lib/api/helpers/auth/magic-link.ts` (and port off `axios` onto `core/api/client.ts`)
- `utils/testUsers.ts` → `lib/data/test-users.ts`; `data/testUsers.csv` → `lib/data/files/test-users.csv`
- `data/documents-fixtures.ts`, `data/documents-testdata.json` → `lib/data/files/` (or merge into the consolidated documents factory if they are payload templates, not assets)
- `pages/keychain-os/*` → `lib/ui/pages/os/{module}/{page}.page.ts` (post Phase 1.5 dedup)

Update [playwright.config.ts:49](playwright.config.ts#L49) `globalSetup` path to the new `core/fixtures/session.setup.ts`. Delete the empty root `utils/`, `pages/`, `data/`, and `types/` (if present) directories.

**Required wiring updates in this phase (verify each before exit):**

1. **[playwright.config.ts](playwright.config.ts) BDD `steps:` globs** — five projects reference `shared/fixtures/bdd.ts`. Update each to `core/fixtures/bdd.ts`:
   - line 138-139 (`os` BDD project)
   - line 172 (`edge` BDD project)
   - line 191 (`360` BDD project)
   - line 203 (`common` BDD project)
   - line 214 (`cross-product` BDD project)
2. **[playwright.config.ts](playwright.config.ts) `globalSetup`** — line 49 references `./shared/utils/keychain-os/globalSetup`. After Phase 1.5a pick the surviving copy, point this at `core/fixtures/session.setup.ts`.
3. **[tsconfig.json](tsconfig.json) `include`** — currently lists `tests/**`, `shared/**`, `data/**`, `playwright.config.ts`, `eslint.config.mjs`, `.features-gen/**`. After Phase 4, `shared/**` and `data/**` no longer exist. Update `include` to `tests/**`, `core/**`, `lib/**`, `playwright.config.ts`, `eslint.config.mjs`, `.features-gen/**`.
4. **[tsconfig.json](tsconfig.json) `paths`** — `@shared/*`, `@fixtures/*`, `@pages/*` aliases remain alive through Phase 5 (per §12 mitigation), then drop in Phase 6.
5. **`require.resolve()` paths anywhere** — grep the repo for `require.resolve('./shared/` and update each hit. (At minimum `playwright.config.ts:49`.)

Update all imports. Update `playwright.config.ts` step paths and BDD project step globs.

**Exit:** `shared/` and `fixtures/` directories deleted. All product code lives under `lib/`. All Playwright fixtures under `core/fixtures/`.

### Phase 5 — Add ESLint layering enforcement (low risk)

- Add `no-restricted-imports` rules from §8.
- Fix any violations surfaced.

**Exit:** new code cannot violate the layering rule.

### Phase 6 — Remove deprecated aliases + retire old docs (low risk)

- Delete `@shared/*`, `@fixtures/*`, `@pages/*` from `tsconfig.json`.
- Replace `docs/ARCHITECTURE.md` with this file.
- Update `CLAUDE.md` to reference `@core/*` and `@lib/*`.

**Exit:** restructure complete. Single source of truth.

---

## 11. Open questions to resolve before Phase 2

1. **Does `BaseCrudFactory` belong in `core/` or `lib/`?**
   Lean **`lib/`** — it encodes an 8-step CRUD test convention (domain), not pure infrastructure. The `ApiClient` it should delegate to lives in `core/`.

2. **Does `playwright.config.ts` move under `core/`?**
   No — Playwright requires it at repo root.

3. **`tests/config/` — does it still belong as a Playwright project once `environment.ts` lives in `core/config/`?**
   Yes, but rename to `tests/_unit/` so it's clearly not a product suite.

4. **Logger output — console-only, Allure-only, or both?**
   Both. One `logger.step()` API, two outputs (console for local dev, Allure step grouping for reports).

5. **Identity injection (multi-user testing) — included in restructure or follow-up?**
   Follow-up. Restructure first; introduce user-descriptor fixtures in a subsequent PR.

---

## 12. Risks

| Risk                                                                        | Mitigation                                                                                     |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Import-path churn breaks in-flight branches                                 | Keep `@shared/*` alias alive through Phase 5. Communicate Phase 4 timing in advance.           |
| ESLint rule too strict, blocks legitimate edge cases                        | Start as `warn` for one sprint, then promote to `error`.                                       |
| `BasePage` abstraction premature without real POMs                          | Port `example.page.ts` first; generalize only after the second real POM lands.                 |
| Migration loses git blame history                                           | Use `git mv` for every move.                                                                   |
| `playwright.config.ts` references break (globalSetup, fixtures, step globs) | Move config-adjacent files in a dedicated PR with explicit verification of every project name. |

---

## 13. Success criteria

- A new contributor can answer "is this framework or test code?" by reading the path alone.
- Adding a new product (e.g. a 4th Keychain app) requires only new dirs under `lib/{api,ui,data}/{product}/` — no changes to `core/`.
- ESLint catches `tests/` files that try to define new fixtures/clients (anti-pattern).
- `core/` has zero imports from `lib/` or `tests/` (verified by ESLint + grep).
- Allure reports show consistent step grouping for every test (via shared `logger`).
- The string `shared/` does not appear in any path in the repo (verified by `find . -name shared -type d` returning nothing).
- The string `fixture` appears in a filename ONLY inside `core/fixtures/`. Verified by: `find . -name "*fixture*" -not -path "./node_modules/*" -not -path "./core/fixtures/*"` returns nothing.
- Each of the 9 audited domains (documents, workflows, food-safety, traceability, production, cycle-count, companies, purchasing, inventory) has exactly one factory + one seeder + one page object — no parallel implementations, no diverging type enums.
- `find . -maxdepth 1 -type d -not -path './.*' -not -path './node_modules'` returns only `core/`, `lib/`, `tests/`, `features/`, `scripts/`, `docs/`. No loose `utils/`, `pages/`, `data/`, `types/`, `fixtures/`, `helpers/`, or `shared/` at the root.
- Exactly one `globalSetup` exists in the repo, lives in `core/fixtures/`, and is the path referenced by `playwright.config.ts`. Verified by `find . -name "globalSetup*" -not -path './node_modules/*'` returning a single file.
- No source file imports `axios`. Verified by `grep -rn "from ['\"]axios['\"]" --include="*.ts" .` returning nothing — all HTTP goes through `core/api/client.ts`.
- Exactly one HTTP client implementation exists, at `core/api/client.ts`. `find . -name "client.ts" -path "*/http/*" -o -name "client.ts" -path "*/api/*" | grep -v node_modules` returns a single file.
- The `USER_AGENT` string literal `Mozilla/5.0 (Macintosh; …)` appears in exactly one file (`core/constants/http.ts`). Verified by `grep -rn "Mozilla/5.0 (Macintosh" --include="*.ts" .` returning one hit.
- Only one OS test tree exists: `tests/os/`. `tests/keychain-os/` is deleted. Verified by `test ! -d tests/keychain-os`.
- The 9 OS modules (`purchasing`, `inventory`, `food-safety`, `traceability`, `production`, `documents`, `companies`, `workflows`, `cycle-count`) each appear under `tests/os/` exactly once. No `inventory-operations/` directory remains anywhere.
- The `helpers/` root directory is gone; the `selectFirstDropdownOption` function lives in `core/ui/actions.ts` and is imported via `@core/ui/actions`.
