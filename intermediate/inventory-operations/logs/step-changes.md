# Step Validation, Consolidation & Registry Diff — inventory-operations/steps.csv

**Date:** 2026-05-27  
**Feature:** features/inventory-operations.feature (35 scenarios INV-001 → INV-035)  
**Registry:** repo/os/steps.csv (16 existing inventory steps)  
**Intermediate:** intermediate/inventory-operations/steps.csv (193 step rows)  
**Validated against:** docs/gherkin.md, docs/step-diff.md, docs/new03-step-diff.md

---

## Executive Summary

| Metric | Value |
|---|---|
| Feature scenarios covered | **35/35 (100%)** |
| Total feature step lines (with Scenario Outline expansion) | **296** |
| Step lines matched | **296 (100%)** |
| Step rows in final CSV | **193** |
| Reused from repo/os exactly | **13** |
| Modified from repo/os | **3** (G-01 domain only, T-02 canonical, T-05 canonical+regex) |
| Net new steps proposed for registry | **177** |
| Duplicate canonicals | **0** |
| Wildcard regex `^(.+)$` | **0** |
| Double-brace `{{...}}` placeholders | **0** |
| Parameter name mismatches (Canonical vs Parameters) | **0** |
| Ambiguous regex matches against feature lines | **0** |
| Unused step rows (no feature line hits) | **0** |

**Status:** Ready to merge into `repo/os/steps.csv`.

---

## Registry Comparison (intermediate vs repo/os/steps.csv)

### Reused EXACTLY (13 rows)
These intermediate rows are byte-identical to the repo/os registry on Canonical, Regex, Parameters, and Domain. They MUST stay synchronized.

| ID | Keyword | Canonical |
|---|---|---|
| G-02 | Given | the {moduleName} module is open |
| G-03 | Given | at least {int} items of types {itemTypes} exist |
| W-01 | When | I navigate to {moduleName} and open the {pageName} page |
| W-02 | When | I click each tab in the following list |
| W-03 | When | I type {itemName} in the {fieldName} field |
| W-04 | When | I clear the search and type a name that does not exist in {domain} |
| W-05 | When | I click the {dropdownName} dropdown and select {selectionType} |
| W-06 | When | I click the expand arrow next to the {itemReference} |
| T-01 | Then | the following columns are visible |
| T-03 | Then | the {tabIdentifier} tab shows every item |
| T-04 | Then | the list filters in real-time to show only {filterCriteria} |
| T-06 | Then | the list updates to show only items {filterCondition} |
| T-07 | Then | the lots are listed under the {itemReference} showing {columnList} |

### Modified from repo/os (3 rows)
These rows share the registry ID but require the registry to be updated when this batch is merged.

| ID | Change | Reason |
|---|---|---|
| **G-01** | Domain: `inventory` → `login` | GHERKIN.md mandates auth steps live in the `login` domain to prevent ambiguous-step errors across feature files. Canonical and regex unchanged. |
| **T-02** | Canonical parameter names: `{tabCategory}/{itemFilterType}` → `{tabType}/{filterType}` | Shorter, more consistent param names. Regex unchanged. |
| **T-05** | Canonical: dropped trailing word `message` from the pattern; Regex: broadened to `^an empty state is shown (?:with a |with )?(.+)$` | Feature INV-014 line 229 uses `with no PO cards displayed` (no trailing "message"); registry pattern only matched `with a X message`. Backward-compatible. |

### New (177 rows)
177 step rows have no matching ID in repo/os and must be added to the registry on merge. They cover the full inventory-operations feature including Bulk Intake, Manual/Order Intake, Outtake, Lot Adjustment, Inventory Logs, validations, auth, and lot-selection strategies. Full list is in the intermediate CSV (every row whose Reason starts with "New step").

---

## New Steps Summary

### By keyword
- Given: 31 new (G-04, G-05, G-06, G-08–G-19, G-21–G-35; some IDs are non-contiguous because duplicates were merged in the previous pass)
- When: 70 new (W-07–W-58, W-61–W-75 plus W-72–W-75 added in this diff pass)
- Then: 76 new (T-08–T-84 and the T-25a, T-43a–T-44b, T-57a–T-57d expansions for Scenario Outline outcomes)

### By domain
- `login`: 3 (G-01 already in registry, plus new G-32 "I am not authenticated", new T-79 "I am redirected to the login page")
- `inventory`: 190

### Added in this diff pass (over the previous step-validate output)
| ID | Why added |
|---|---|
| **W-75** | INV-015 Scenario Outline uses `I set Action to "<action>" and provide rejection reason if required`. W-25 only matches the "and select a storage location" variant. |
| **T-25a** | INV-014 line 233 uses the short form `Received By, Date, and Time are pre-filled`. T-25 only matches the "X field is Y" / "X and Y fields are Z" forms. |

---

## Modifications Applied in This Diff Pass

### M-1: T-25 regex over-matched
- **Before:** `^(?:the )?(.+?) (?:field is|fields are) (.+)$` — failed on INV-014 line 233 (no "field is/fields are")
- **First attempt:** Added `|are` alternation; resulted in T-25 shadowing T-32, T-51, T-53, T-54, T-61, T-63–T-65 (all "X are Y" Then-steps)
- **Final:** Anchored T-25 regex on the word `pre-filled` (`^(?:the )?(.+?) (?:field is|fields are) (?:pre-filled )(.+)$`) and added dedicated T-25a for the short form.

### M-2: T-14 regex shadowed T-61
- **Before:** `^the Inventory Logs page opens with (.+)$` matched both "...with X tabs" (T-14) and "...with the following columns" (T-61)
- **After:** `^the Inventory Logs page opens with (.+) tabs$` — anchored on trailing `tabs`. Canonical updated to "the Inventory Logs page opens with {tabList} tabs".

### M-3: T-16 regex shadowed T-32
- **Before:** `^the lot is (.+)$` matched both "the lot is removed from inventory" (T-16) and "the lot is split into sub-lots..." (T-32)
- **After:** `^the lot is (.+) from inventory$` — anchored on trailing `from inventory`. Canonical updated to "the lot is {actionState} from inventory".

### M-4: G-05 regex shadowed G-02 and G-23
- **Before:** `^the (.+) is open$` matched modules ("the Inventory module"), pages ("the Stock page"), and forms ("the Manual Intake form")
- **After:** `^the (.+? (?:page|Step \d+)) is open$` — requires trailing `page` or `Step N` qualifier. "Similar to" cleaned up to only include true pages.

### M-5: W-28 regex over-matched
- **Before:** `^I click "(.+)"$` matched "I click \"Filters\" and apply..." (W-09), "I click \"Update Inventory\" and select..." (W-17), and "I click \"Split Lot\"" (W-28)
- **After:** `^I click "([^"]+)"$` — no embedded quotes allowed, so trailing "and..." text disqualifies the match.

### M-6: W-34 over-matched W-33
- **Before:** `^I fill (.+) and (.+)$` shadowed `^I fill all fields except (.+) and click "(.+)"$` (W-33)
- **After:** `^I fill ((?!all fields except).+?)$` — negative lookahead excludes the "all fields except" prefix. Canonical simplified to `I fill {fieldDetails}` (the chained And-step is its own row).

### M-7: W-61 over-matched W-38
- **Before:** `^I leave the (.+) blank and submit$` matched both "I leave the X field blank and submit" (W-38) and "I leave the Rejection Reason blank and submit" (W-61)
- **After:** `^I leave the ((?:(?!field ).)+?) blank and submit$` — negative lookahead excludes the word `field`, so W-38 uniquely matches the `field` form.

### M-8: T-25a (new) over-matched T-54
- **Before:** `^(.+) are pre-filled$` matched both "Received By, Date, and Time are pre-filled" (T-25a) and "the current quantity, expiry date, and storage location are pre-filled" (T-54)
- **After:** `^((?!the )[A-Z].+) are pre-filled$` — requires uppercase first character and no leading `the `, so T-54 uniquely matches.

### M-9: W-42 punctuation mismatch
- **Before:** Canonical/regex used semicolons (`I open the X form; fill the first line item; ...`); feature INV-020 uses commas.
- **After:** Canonical, regex, and Similar-to all use commas to align with feature line 321.

### M-10: T-57 punctuation mismatch
- **Before:** Canonical/regex used semicolons; INV-022 Examples row outcome uses commas (`the lot quantity increases, On-Hand updates, and an adjustment log entry is created`).
- **After:** All commas.

---

## Scenario Coverage (35/35)

Every INV scenario has 100% step matching, with **0 ambiguous matches** in the resolved CSV.

| Scenario | Steps Matched | Status |
|---|---|---|
| INV-001 | 16/16 | OK |
| INV-002 | 5/5 | OK |
| INV-003 | 3/3 | OK |
| INV-004 | 10/10 | OK |
| INV-005 | 7/7 | OK |
| INV-006 | 8/8 | OK |
| INV-007 | 7/7 | OK |
| INV-008 | 7/7 | OK |
| INV-009 | 3/3 | OK |
| INV-010 | 7/7 | OK |
| INV-011 (Outline ×3) | 21/21 | OK |
| INV-012 | 9/9 | OK |
| INV-013 | 3/3 | OK |
| INV-014 | 16/16 | OK |
| INV-015 (Outline ×2) | 14/14 | OK |
| INV-016 (Outline ×3) | 9/9 | OK |
| INV-017 (Outline ×3) | 9/9 | OK |
| INV-018 | 13/13 | OK |
| INV-019 | 7/7 | OK |
| INV-020 (Outline ×2) | 6/6 | OK |
| INV-021 | 9/9 | OK |
| INV-022 (Outline ×5) | 15/15 | OK |
| INV-023 | 4/4 | OK |
| INV-024 (Outline ×4) | 12/12 | OK |
| INV-025 | 12/12 | OK |
| INV-026 | 4/4 | OK |
| INV-027 | 10/10 | OK |
| INV-028 | 13/13 | OK |
| INV-029 | 6/6 | OK |
| INV-030 | 9/9 | OK |
| INV-031 | 9/9 | OK |
| INV-032 | 3/3 | OK |
| INV-033 | 3/3 | OK |
| INV-034 | 4/4 | OK |
| INV-035 | 3/3 | OK |

**Totals:** 296 step invocations (Outline expansions counted as separate executions), 296 matched, 0 unmatched.

---

## Validation Results (per GHERKIN.md and step-diff.md)

| Rule | Result |
|---|---|
| Auth steps have `domain="login"` (not `inventory`) | PASS — G-01, G-32, T-79 all on `login` |
| Parameter names in Canonical match the Parameters column | PASS — 0 mismatches across 193 rows |
| No wildcard regex `^(.+)$` patterns | PASS — 0 occurrences |
| No double-brace `{{paramName}}` placeholders | PASS — 0 occurrences |
| No duplicate Canonical text (Cucumber AmbiguousStepDefinitionsError) | PASS — 193 rows, 193 unique canonicals |
| Scenario Outline outcomes are concrete testable steps | PASS — INV-016 (T-43/T-43a/T-43b), INV-017 (T-44/T-44a/T-44b), INV-022 (T-57/T-57a/T-57b/T-57c/T-57d), INV-024 (T-60) all expanded |
| All 35 feature scenarios covered | PASS — 100% (296/296 step invocations matched) |
| Regex patterns are unambiguous against the feature text | PASS — 0 ambiguous matches (14 were detected and resolved in this pass) |
| Given/When/Then BDD semantics respected | PASS — G-33 was re-classified from When to Given in the previous pass; no further BDD violations introduced |
| Regex patterns properly anchored (`^` and `$`) | PASS |

---

## Commit Readiness

| Check | Status |
|---|---|
| 100% scenario coverage | ✓ |
| 100% step-line coverage (incl. Scenario Outline expansion) | ✓ |
| Zero ambiguous regex matches | ✓ |
| Zero duplicate canonicals | ✓ |
| Zero wildcard regexes | ✓ |
| Zero double-brace placeholders | ✓ |
| Parameter consistency verified | ✓ |
| Auth steps domain-corrected to `login` | ✓ |
| Modifications to repo/os steps clearly flagged in Reason column | ✓ |
| All new step rows have anchored, specific regex | ✓ |

**Status: READY to merge to repo/os/steps.csv.**

### What changes need to land in repo/os/steps.csv

1. **Update G-01**: change Domain from `inventory` to `login`.
2. **Update T-02**: rename parameters from `{tabCategory}/{itemFilterType}` to `{tabType}/{filterType}` (cosmetic only).
3. **Update T-05**: replace Canonical and Regex with the broadened versions (`an empty state is shown with a {emptyStateMsg}` / `^an empty state is shown (?:with a |with )?(.+)$`).
4. **Add 177 new rows** as listed in `intermediate/inventory-operations/steps.csv` (every row whose Reason starts with "New step").

---

## Files Touched in This Pass

- `/Users/vickybiswas/.cline/worktrees/3a709/keychain-e2egen/intermediate/inventory-operations/steps.csv`
  - T-25: regex anchored on `pre-filled`
  - T-25a: NEW row for short-form `X are pre-filled`
  - T-14: regex anchored with trailing `tabs`
  - T-16: regex anchored with trailing `from inventory`
  - T-57: punctuation aligned (semicolons → commas)
  - G-05: regex anchored with trailing `page` or `Step N`
  - W-28: regex anchored to disallow embedded quotes
  - W-34: regex uses negative lookahead to exclude `all fields except`; canonical simplified
  - W-42: punctuation aligned (semicolons → commas)
  - W-61: regex uses negative lookahead to exclude the word `field`
  - W-75: NEW row for `I set Action to <action> and provide rejection reason if required`
- `/Users/vickybiswas/.cline/worktrees/3a709/keychain-e2egen/intermediate/inventory-operations/logs/step-changes.md` (this document)

---

## Recommendations for Registry Hygiene (non-blocking)

1. **Cross-feature auth steps file:** When implementing, place G-01, G-32, T-79 in `tests/common/auth/bdd-steps/auth-common.steps.ts` so future features that mention authentication don't duplicate them.
2. **Compound When-steps** (W-41, W-42, W-43, W-46, W-47, W-68): still chain 4–5 actions in one step. Step definitions can be implemented as-is, but consider splitting these scenarios in a future Gherkin pass to improve test isolation and failure pinpointing.
3. **Punctuation rule:** This pass uncovered two semicolon-vs-comma mismatches (W-42, T-57) introduced when canonicals were written separately from the feature text. Adopt commas as the default Gherkin step punctuation across the suite; reserve semicolons for documentation/data-table cell separators only.
