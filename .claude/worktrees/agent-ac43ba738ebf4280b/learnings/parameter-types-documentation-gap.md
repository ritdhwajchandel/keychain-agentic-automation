# Parameter Types Documentation Gap

**Date**: 2026-05-26  
**Context**: Step consolidation validation of inventory feature (test1.feature) and intermediate/steps.csv

## The Gap

The inventory step registry (intermediate/steps.csv) uses 8 custom parameter types across its 16 steps:
- {actorRole}, {moduleName}, {int}, {itemTypes}
- {tabCategory}, {itemFilterType}, {tabIdentifier}, {filterCriteria}
- {emptyStateMessage}, {filterCondition}, {columnList}, {itemReference}, {pageName}
- {dropdownName}, {selectionType}, {fieldName}

However, **no centralized documentation exists** defining what values each parameter type accepts or how to validate them.

## Why It Matters

### 1. Step Definition Implementation Ambiguity
When developers write step definitions in TypeScript/JavaScript using playwright-bdd, they need to know:
- What values are valid for {actorRole}? (Manufacturer, Distributor, Retailer, Admin, etc.)
- What values are valid for {moduleName}? (Inventory, Purchasing, Production, Documents, etc.)
- What values are valid for {tabCategory}? (Raw Materials, Packaging, Finished Goods, etc.)

Without this documentation, developers guess or hardcode assumptions into step definitions:

```typescript
// ❌ Unclear what roles are valid
Given('I am authenticated as a {actorRole}', async ({ page }, role: string) => {
  // Is it 'Manufacturer' or 'manufacturer'? 'MANUFACTURER'? 'mfr'?
  // Is Distributor valid? Retailer?
});
```

### 2. Test Data Builder Coupling
The lib/data/builders pattern (from ARCHITECTURE.md) depends on knowing parameter type values:

```typescript
// ❌ Without documented parameter types, builders can't validate inputs
export function buildItemCreate(overrides?: { type?: string; status?: string }) {
  return {
    type: overrides?.type ?? 'Raw Material', // Hard-coded assumption
    status: overrides?.status ?? 'Active',
  };
}
```

Scenarios become fragile when builders assume different values than steps expect.

### 3. Feature File Consistency
Different feature files might use different phrasing for the same concept:
- One file: "I am authenticated as a Manufacturer"
- Another file: "I am authenticated as a manufacturer" (lowercase)
- Another file: "I am authenticated as a MFR" (abbreviation)

Without documented types, the step registry becomes inconsistent across files.

### 4. Regex Pattern Specificity
Today, many parameter types use overly broad capture patterns:

| Parameter | Current Regex | Risk |
|-----------|---------------|------|
| {actorRole} | (.+) | Matches ANY string, including invalid roles |
| {moduleName} | (.+) | Could match typos or future modules not yet defined |
| {tabCategory} | (.+) | Accepts any tab name without validation |
| {filterCriteria} | (.+) | Too generic; allows nonsensical filters |

With documented parameter types, regex patterns could be more specific:

```regex
# Current (too broad)
^I am authenticated as a (.+)$

# Better (constrained)
^I am authenticated as a (Manufacturer|Distributor|Retailer|Admin)$
```

### 5. Cucumber Parameter Type Definition
The docs/step.md file mentions "Custom parameter types" (§2) but shows only a stub:

```typescript
defineParameterType({
  name: 'role',
  regexp: /admin|standard|guest/,
  transformer: (s): Role => s as Role,
});
```

For inventory steps, we need:

```typescript
defineParameterType({
  name: 'actorRole',
  regexp: /Manufacturer|Distributor|Retailer|Admin/,
  transformer: (s): ActorRole => s as ActorRole,
});

defineParameterType({
  name: 'moduleName',
  regexp: /Inventory|Purchasing|Production|Documents|Workflows|Food Safety|Traceability|Cycle Count|Companies|Bills/,
  transformer: (s): ModuleName => s as ModuleName,
});
```

This allows TypeScript to catch invalid parameter values at compile time.

## Suggested Updates to Documentation

### 1. Create `docs/parameter-types.md`

A new file defining all custom parameter types used across the step registry:

```markdown
# Custom Parameter Types

## Core Inventory Parameter Types

### {actorRole}
**Domain**: Authentication / Authorization  
**Valid Values**: Manufacturer | Distributor | Retailer | Admin | Auditor | Guest  
**Used In**: G-01 (I am authenticated as a {actorRole})  
**TypeScript Type**: 'Manufacturer' | 'Distributor' | 'Retailer' | 'Admin' | 'Auditor' | 'Guest'  
**Regex**: `(Manufacturer|Distributor|Retailer|Admin|Auditor|Guest)`

### {moduleName}
**Domain**: Navigation / UI  
**Valid Values**: Inventory | Purchasing | Production | Documents | Workflows | Food Safety | Traceability | Cycle Count | Companies | Bills  
**Used In**: G-02, W-01  
**TypeScript Type**: string (constrained enum)  
**Regex**: `(Inventory|Purchasing|Production|Documents|Workflows|Food Safety|Traceability|Cycle Count|Companies|Bills)`

### {tabCategory}
**Domain**: Inventory Stock Filtering  
**Valid Values**: Raw Materials | Packaging | Finished Goods | Semi Finished Goods | Supplies | Packaging Components  
**Used In**: T-02  
**TypeScript Type**: string (constrained list)  
**Regex**: `(Raw Materials|Packaging|Finished Goods|Semi Finished Goods|Supplies|Packaging Components)`

### {itemTypes}
**Domain**: Inventory Classification  
**Valid Values**: Raw Material | Packaging | Finished Goods | Semi Finished Goods | Supplies | Packaging Components (separated by ; or ,)  
**Used In**: G-03  
**TypeScript Type**: string (semicolon-delimited list)  
**Regex**: `.+` (accepts flexible format)  
**Note**: Parameterized to allow test data variation; actual parsing delegates to step definition

### {filterCriteria}
**Domain**: List Filtering  
**Valid Values**: matching items | active items | items by status | items by name  
**Used In**: T-04  
**TypeScript Type**: string (domain-contextual)  
**Regex**: `.+` (intentionally broad; filtered by context)  
**Note**: Generic placeholder for feature-specific filtering logic

## Implementation Notes

1. **TypeScript Enums**: Create `/lib/types/inventory/actor-role.ts` and similar for each type
2. **Cucumber Transformer**: Register each type in `support/parameter-types.ts` (docs/step.md §2)
3. **Regex Constraints**: Update `intermediate/steps.csv` regex column to use specific patterns instead of `(.+)`
4. **Documentation Location**: Link from `docs/GHERKIN.md §5` (Parameterization)
```

### 2. Update `docs/GHERKIN.md`

Add a reference in the Parameterization section (§5):

```markdown
### Custom Parameter Type Registry

All custom parameter types used in Gherkin steps must be documented in `docs/parameter-types.md`. Before parameterizing a new step:

1. Check if the parameter type already exists
2. If not, add it to the registry with:
   - Valid values (constrained list)
   - Used-in steps (which steps use this parameter)
   - TypeScript type definition
   - Regex pattern (should be specific, not `(.+)`)
3. Update `support/parameter-types.ts` with the transformer function
4. Update regex in `intermediate/steps.csv` to match the documented pattern
```

### 3. Update `docs/step.md`

Expand the "Custom parameter types" section (§2) with concrete examples:

```markdown
## 2 Custom parameter types

Define in `support/parameter-types.ts`:

```ts
import { defineParameterType } from 'playwright-bdd';

export type ActorRole = 'Manufacturer' | 'Distributor' | 'Retailer' | 'Admin';

defineParameterType({
  name: 'actorRole',
  regexp: /Manufacturer|Distributor|Retailer|Admin/,
  transformer: (s): ActorRole => s as ActorRole,
});
```

**Registry**: See `docs/parameter-types.md` for the complete list of defined types and their valid values.

Use these for every recurring domain concept (`{actorRole}`, `{moduleName}`, `{tabCategory}`, etc.). 
If a value appears in 3+ scenarios, it becomes a parameter type.

### Why Specific Regex Matters

Bad: `^I am authenticated as a (.+)$` — matches "I am authenticated as a xyz"  
Good: `^I am authenticated as a (Manufacturer|Distributor|Retailer|Admin)$` — matches only valid roles

Specific patterns catch errors early:
- Invalid role in a feature file is caught by the regex, not by runtime test failure
- IDE autocomplete works better when the parameter type is an enum, not a string
```

## Implementation Plan

### Phase 1 (This Session)
- Create `learnings/parameter-types-documentation-gap.md` (this document)
- Commit with "Learning: parameter-types-documentation-gap - Need registry for custom parameter types"

### Phase 2 (Next Work Block)
- Create `docs/parameter-types.md` with inventory domain types documented
- Update regex patterns in `intermediate/steps.csv` to be more specific
- Create `lib/types/inventory/actor-role.ts` and similar TypeScript types
- Update `docs/GHERKIN.md` and `docs/step.md` per suggestions above
- Commit: "docs: Add parameter type registry and update step guidelines"

### Phase 3 (Implementation)
- Update `support/parameter-types.ts` with transformer functions for each type
- Update step definition placeholders in tests/os/inventory/bdd-steps/ to use constrained parameter types
- CI check: Verify all steps use only documented parameter types

## Related Issues

- None yet, but this gap will cause issues when:
  - Additional inventory feature files are added
  - Cross-domain features reuse inventory steps with different parameter values
  - Team members write step definitions without knowing valid parameter values

## Success Criteria

- [x] Gap identified and documented
- [ ] Parameter types documented in `docs/parameter-types.md`
- [ ] TypeScript types created for each parameter type
- [ ] Cucumber parameter types registered in `support/parameter-types.ts`
- [ ] Regex patterns updated to be domain-specific (not generic `.+`)
- [ ] `docs/GHERKIN.md` references the parameter type registry
- [ ] New steps must register parameter types before merging to main
