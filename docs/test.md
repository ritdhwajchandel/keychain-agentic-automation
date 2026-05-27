# Test Rules

## 1. Waits and Timing

- ❌ `page.waitForTimeout(N)` — banned. If you've typed it, delete it.
- ✅ Playwright auto-waits on actions (`click`, `fill`). Trust it.
- ✅ Explicit waits on conditions:
  ```ts
  await expect(page.getByText('Order confirmed')).toBeVisible();
  await page.waitForURL(/\/order\/[a-z0-9-]+/);
  await page.waitForResponse(r => r.url().includes('/api/orders') && r.status() === 201);
  ```
- For polling on backend state, use Playwright's `expect.poll`:
  ```ts
  await expect.poll(async () => (await orderApi.getById(id)).status, {
    timeout: 10_000,
    intervals: [500, 1000, 2000],
  }).toBe('CONFIRMED');
  ```

---

## 2. Assertions

- Hard `expect()` by default. `expect.soft()` ONLY when verifying multiple independent facts about the same state (e.g. confirmation page fields).
- `Then` steps MUST contain at least one assertion. A `Then` with no `expect` is a bug.
- `Given` and `When` steps MUST NOT contain assertions. (Status-code checks in API clients are infrastructure, not test assertions — they're allowed there.)

### 2.1 Negative assertions (asserting absence)

Negative assertions need explicit timeout strategies. A naive check passes before the element has had a chance to appear.

```ts
// ✅ — auto-retries for up to 5s, fails if the element ever becomes visible
await expect(page.getByText('Error')).not.toBeVisible({ timeout: 5_000 });

// ❌ — passes instantly, before the page has even rendered
expect(await page.getByText('Error').isVisible()).toBe(false);
```

### 2.2 Error messages (expected vs found)

Every assertion MUST carry a descriptive message stating what was expected vs. what was found. Default framework messages are not enough for CI triage.

```ts
// ✅
expect(actual, `expected order status "CONFIRMED", got "${actual}"`).toBe('CONFIRMED');

// ❌ — default message: "expected 'X' to equal 'Y'". Useless when buried in 50 failures.
expect(actual).toBe('CONFIRMED');
```

---

## 3. Locale, Currency, and Time Conventions

These are easy to get wrong and break tests on weekends, in different time zones, or when CI runs in a different locale than the developer's laptop.

**Rules:**
- **Dates in Gherkin MUST be ISO 8601 absolute (`2026-01-15`) OR explicitly relative with a unit (`{int} days from today`).** Banned: `"next Tuesday"`, `"tomorrow"`, `"in a week"` — these break the moment CI runs on a different day.
- **Currency in Gherkin uses the symbol + amount with no thousands separators: `$1500.00`, `€42.50`.** Parser in `support/parameter-types.ts` returns `{ amount: number, currency: ISO4217 }`.
- **Numbers as `int` or `float` parameter types.** No locale-aware parsing (no commas as thousands separators in Gherkin).
- **Test runs MUST set `TZ=UTC` in CI and locally.** Add to `.env.example` and the GitHub Actions workflow.
- **Faker calls MUST use the default `en` locale for any data appearing in assertions.** If you need international data, use a dedicated fixture; never mix locales mid-scenario.

---

## 4. Configuration

`playwright.config.ts` is the single config. No environment-specific configs — drive differences via env vars consumed by `src/config/env.ts`.

```ts
import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';

const bddApi = defineBddProject({
  name: 'api',
  features: 'features/api/**/*.feature',
  steps: ['src/steps/api.steps.ts', 'src/steps/common.steps.ts'],
});

const bddUi = defineBddProject({
  name: 'chromium',
  features: ['features/**/*.feature', '!features/api/**'],
  steps: 'src/steps/**/*.ts',
});

export default defineConfig({
  fullyParallel: true,
  workers: process.env.CI ? 4 : undefined,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
    ['playwright-bdd/reporter/cucumber', { outputFile: 'reports/cucumber.json' }],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    extraHTTPHeaders: { Accept: 'application/json' },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },
  projects: [
    bddApi,
    { ...bddUi, use: { ...devices['Desktop Chrome'] } },
  ],
});
```

**Locked values — do not change without RFC:**
- `retries: 1` in CI. Higher hides flakiness.
- `timeout: 30_000` per scenario.
- `trace: 'retain-on-failure'`. Always.

---

## 5. Running Tests

### 5.1 First time

```bash
npm ci
npx playwright install --with-deps
cp .env.example .env             # set BASE_URL, TZ=UTC, etc.
```

### 5.2 Pre-PR step inventory (mandatory if you touched features or steps)

```bash
npx bddgen                       # compile features to test files
npx playwright test --list       # see every test that would run; verify no "undefined step" errors
```

If any step is unmatched, fix it (canonical phrasing or add to registry) before opening the PR.

### 5.3 Daily commands

| Goal | Command |
|---|---|
| Run everything | `npm test` |
| Smoke only | `npm test -- --grep @smoke` |
| API only | `npm test -- --project=api` |
| Single feature | `npm test -- features/checkout/cart.feature` |
| Headed (visible browser) | `npm test -- --headed` |
| UI mode (interactive) | `npm run test:ui` |
| Debug a scenario | `npm test -- --debug --grep "Successful checkout"` |
| Update snapshots | `npm test -- --update-snapshots` |
| One worker (serial) | `npm test -- --workers=1` |

`npm test` MUST run `bddgen` first:
```json
"scripts": {
  "bddgen": "bddgen",
  "test": "bddgen && playwright test",
  "test:ui": "bddgen && playwright test --ui",
  "steps:inventory": "bddgen && playwright test --list",
  "report": "playwright show-report reports/html"
}
```

### 5.4 Viewing results

```bash
npm run report                     # opens HTML report
npx playwright show-trace path     # opens trace viewer for a specific run
```

### 5.5 CI tiers (binding)

| Trigger | Tier | Blocks | SLA |
|---|---|---|---|
| PR open / update | `@smoke` | merge | < 5 min |
| PR ready-to-merge | `@core` (sharded ×4) | merge | < 15 min |
| Push to `main` | `@regression` (sharded ×8) | release | < 30 min |
| Nightly cron | `@regression` + `@cross-browser` | release | < 45 min |
| Post-deploy to prod | `@prod-smoke` | rollback decision | < 3 min |

Pipeline lives in `.github/workflows/e2e.yml`. Do not bypass via `[skip ci]`. Do not mark failing checks as "not required."

---

## 6. Anti-Patterns (FORBIDDEN - do not create or commit)

| # | Anti-pattern | Why it's forbidden |
|---|---|---|
| 1 | `page.waitForTimeout(N)` | Masks real conditions, causes flakes |
| 2 | UI-driven login as setup | Slow, flaky, redundant — use API |
| 3 | Shared test data (`testUser1`) | Parallel collisions, cleanup nightmares |
| 4 | Locators in step files | Tight coupling, unfixable when UI changes |
| 5 | Module-level `let` state | Breaks parallel workers |
| 6 | `expect.soft()` everywhere | Cascading garbage failures |
| 7 | Try/catch around assertions | Hides real failures |
| 8 | Conditional logic in steps (`if/else`) | Tests must be deterministic |
| 9 | Skipped tests (`test.skip`) without a linked ticket | Rot |
| 10 | Selectors by CSS class | Break with every restyle |
| 11 | Asserting via `console.log` and eyeballing | Not an assertion |
| 12 | Catch-all `Then I should see correct results` | Says nothing, asserts nothing |
| 13 | Cross-scenario data leakage | Order-dependent suite is a broken suite |
| 14 | Hand-rolled HTTP via `fetch` / `axios` | Use Playwright `request` |
| 15 | Relative dates ("next Tuesday") | Breaks on different days |
| 16 | New step without a registry row | Drift and duplication |
| 17 | Negative assertion without explicit timeout | Passes spuriously |
| 18 | Default `expect` messages on assertions | Useless CI triage |
| 19 | One giant step doing five things | Untestable, unmaintainable |
| 20 | Disabling required CI checks to merge | Cultural cancer |
