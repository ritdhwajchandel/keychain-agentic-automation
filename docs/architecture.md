# Keychain E2E Automation Framework

## Overview

The Keychain E2E framework is a layered automation platform designed to support scalable UI, API, and BDD automation across multiple products.

The framework architecture emphasizes:

* Clear separation of responsibilities
* Strong layering boundaries
* Product scalability
* Reusable infrastructure
* Maintainable test organization
* Consistent API and UI abstractions
* BDD-first collaboration

---

# Core Design Principles

## Layered Architecture

The framework is divided into three primary layers:

| Layer               | Directory | Responsibility                               |
| ------------------- | --------- | -------------------------------------------- |
| Infrastructure      | `core/`   | Generic framework capabilities               |
| Product Scaffolding | `lib/`    | Product-aware reusable automation components |
| Test Layer          | `tests/`  | Specs, BDD steps, resources                  |

---

## Dependency Rules

Lower layers may never import higher layers.

| Layer    | Allowed Imports |
| -------- | --------------- |
| `core/`  | none            |
| `lib/`   | `core/`         |
| `tests/` | `core/`, `lib/` |

This ensures:

* clean dependency direction
* isolated framework infrastructure
* scalable product onboarding
* reduced framework drift

---

# Project Structure

```text
keychain-e2e/
├── core/
├── lib/
├── tests/
├── features/
├── docs/
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

---

# Core Layer (`core/`)

The `core/` layer contains reusable framework infrastructure shared across all products.

## Structure

```text
core/
├── api/
├── ui/
├── fixtures/
├── schema/
├── config/
├── reporting/
├── utils/
├── constants/
└── types/
```

---

## API Infrastructure

```text
core/api/
├── client.ts
├── retry.ts
├── http-error.ts
└── interceptors.ts
```

### Responsibilities

* HTTP transport abstraction
* retry policies
* request/response logging
* error handling
* shared API execution behavior

---

## UI Infrastructure

```text
core/ui/
├── base-page.ts
├── base-component.ts
├── actions.ts
└── locators.ts
```

### BasePage

All page objects extend `BasePage`.

Provides:

* navigation helpers
* synchronization helpers
* visibility assertions
* screenshot support
* wait handling

### BaseComponent

Reusable widget abstraction:

* tables
* modals
* dropdowns
* toasts
* reusable sections

### Actions

Centralized resilient UI interactions:

* safe click
* safe fill
* wait for stability
* retryable actions

---

## Fixtures

```text
core/fixtures/
├── base.ts
├── api-fixture.ts
├── ui-fixture.ts
├── bdd.ts
└── session.setup.ts
```

### Fixture Rule

The term `fixture` is reserved exclusively for Playwright `test.extend()` patterns.

No helper, utility, or setup abstraction outside `core/fixtures/` may use the word `fixture`.

---

## Reporting

```text
core/reporting/
├── logger.ts
└── attach.ts
```

### Responsibilities

* Allure integration
* structured logging
* screenshot attachments
* request/response attachments
* execution tracing

---

## Utilities

```text
core/utils/
├── retry.ts
├── wait.ts
├── random.ts
├── tags.ts
├── time.ts
├── filesystem.ts
├── csv.ts
├── json.ts
└── environment.ts
```

### Rules

Utilities must:

* remain framework-level
* stay product-agnostic
* avoid assertions
* avoid orchestration
* remain reusable

---

# Product Layer (`lib/`)

The `lib/` layer contains reusable product-aware automation abstractions.

## Structure

```text
lib/
├── api/
├── ui/
├── data/
└── factories/
```

---

# API Architecture

## Structure

```text
lib/api/
├── services/
├── helpers/
└── data/
```

---

## Services

```text
lib/api/services/{product}/{module}/
```

### Responsibilities

Services are thin transport wrappers.

Allowed:

* endpoint construction
* HTTP verb execution
* forwarding request options

Forbidden:

* assertions
* retries
* orchestration
* envelope parsing
* header injection
* param filtering

---

## Helpers

```text
lib/api/helpers/{product}/{module}/
```

### Responsibilities

Helpers provide test-facing orchestration.

Allowed:

* request preprocessing
* header injection
* envelope parsing
* orchestration flows
* convenience methods

Examples:

* `createOrReactivate()`
* `findById()`
* `createAndApprove()`

Tests should consume helpers instead of services directly.

---

## Data Layer

```text
lib/api/data/
├── pojo/
├── builders/
└── schemas/
```

---

### POJO Layer

Contains:

* request interfaces
* response interfaces
* enums
* API contracts

No logic allowed.

---

### Builder Layer

Pure test data generation.

Responsibilities:

* faker usage
* payload generation
* override support
* deterministic naming

Forbidden:

* HTTP calls
* Playwright usage
* assertions

---

### Schema Layer

Contains:

* JSON schemas
* response validation schemas
* API validation contracts

---

# UI Architecture

## Structure

```text
lib/ui/
├── pages/
└── components/
```

---

## Page Objects

```text
lib/ui/pages/{product}/{module}/
```

### Rules

Every page object:

* extends `BasePage`
* owns only its screen behavior
* avoids unrelated assertions
* encapsulates locators
* exposes reusable actions

---

## Components

```text
lib/ui/components/
├── data-table.ts
├── modal.ts
└── dropdown.ts
```

Reusable cross-product UI widgets.

---

# Factories

```text
lib/factories/
```

Factories provide reusable CRUD primitives.

### Responsibilities

* entity creation
* cleanup
* reusable setup
* API orchestration

### Rules

Factories:

* are data/API-oriented
* do not contain UI logic
* do not contain Playwright interactions

---

# Seeders

```text
lib/data/seeders/
```

Seeders orchestrate higher-level feature preconditions.

Examples:

* vendor setup
* workflow bootstrap
* inventory preparation
* bulk entity creation

### Rule

Seeders delegate to factories instead of duplicating CRUD implementations.

---

# Test Layer (`tests/`)

The `tests/` layer contains executable specifications and test resources.

## Structure

```text
tests/
├── os/
├── edge/
├── 360/
├── common/
├── cross-product/
├── resources/
└── config/
```

---

# Module Structure

```text
tests/os/{module}/
├── api/
└── bdd-steps/
```

---

## API Tests

```text
tests/os/{module}/api/
```

Contains:

* CRUD validation
* integration tests
* endpoint behavior tests
* API assertions

---

## BDD Step Definitions

```text
tests/os/{module}/bdd-steps/
```

Contains:

* Gherkin step implementations
* reusable domain flows
* feature-specific orchestration

---

# Test Resources

## Structure

```text
tests/resources/
├── files/
├── payloads/
├── templates/
├── uploads/
└── fixtures/
```

---

## Purpose

Centralized location for reusable execution resources.

Examples:

* CSV uploads
* Excel files
* PDFs
* images
* payload templates
* mock datasets
* import/export validation assets

---

## Resource Rules

Allowed:

* static datasets
* upload files
* reusable payloads
* import/export assets
* templates

Forbidden:

* business logic
* Playwright fixtures
* helper methods
* orchestration code
* page objects

---

# Feature Files

```text
features/{product}/{module}/
```

Feature files remain business-readable and product-owned.

---

# Naming Standards

## Page Objects

```text
*.page.ts
```

Allowed only inside:

```text
lib/ui/pages/
```

---

## Factories

```text
*.factory.ts
```

Allowed only inside:

```text
lib/factories/
```

---

## Seeders

```text
*.seeder.ts
```

Allowed only inside:

```text
lib/data/seeders/
```

---

## Fixtures

```text
*-fixture.ts
```

Allowed only inside:

```text
core/fixtures/
```

Reserved exclusively for Playwright fixtures.

---

# Path Aliases

```json
{
  "compilerOptions": {
    "paths": {
      "@core/*": ["core/*"],
      "@lib/*": ["lib/*"]
    }
  }
}
```

---

# ESLint Layer Enforcement

Architecture boundaries are enforced using restricted import rules.

## Rules

* `core/` cannot import from `lib/` or `tests/`
* `lib/` cannot import from `tests/`
* `tests/` may import from both

---

# Framework Outcomes

The architecture enables:

* scalable multi-product automation
* reusable infrastructure
* consistent API abstractions
* reusable UI components
* isolated product ownership
* maintainable BDD automation
* cleaner onboarding experience
* reduced architectural drift

---

# Success Criteria

The framework is considered successful when:

* paths clearly communicate ownership
* infrastructure is isolated from products
* reusable UI components are centralized
* services remain transport-only
* helpers own orchestration
* builders remain pure data generators
* fixtures exist only under `core/fixtures/`
* no shared dumping-ground directories exist
* import boundaries are automatically enforced
* onboarding new products requires no framework redesign
