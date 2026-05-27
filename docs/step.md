# Step Rules
 
## 1 Signature (the only correct form)

```ts
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures';

const { Given, When, Then } = createBdd(test);

Given('I am logged in as a {role}', async ({ authedUser, loginPage }, role: Role) => {
  await loginPage.loginAs(role);
});
```

**Rules:**
- MUST destructure fixtures from the first parameter. No `this`. No World.
- MUST be `async`. Never sync.
- MUST `await` every Playwright call. Unawaited promises cause silent flakes.
- Parameters MUST be typed. No `any`. No implicit `any`.
- One step = one user intent. If a step body exceeds 10 lines, refactor into the page object / client.
- The canonical phrasing MUST match the `Canonical` column of the registry row exactly.

> Note: playwright-bdd uses **arrow functions with destructured fixtures**, not `function` with `this: CustomWorld`. If you're carrying patterns from cucumber-js, drop them. There is no World here.

## 2 Custom parameter types

Define in `support/parameter-types.ts`:

```ts
import { defineParameterType } from 'playwright-bdd';

export type Role = 'admin' | 'standard' | 'guest';

defineParameterType({
  name: 'role',
  regexp: /admin|standard|guest/,
  transformer: (s): Role => s as Role,
});
```

Use these for every recurring domain concept (`{role}`, `{currency}`, `{date}`, `{entity}`). If a string appears in 3+ scenarios, it becomes a parameter type and gets a row in §4.

## 3 Forbidden in step files

- ❌ Locators (`page.locator(...)`, `getByRole(...)`)
- ❌ Direct HTTP calls (`request.post(...)`)
- ❌ Module-level mutable state (`let lastUser = null` at top of file)
- ❌ `console.log` (use `test.info().annotations` for diagnostics)
- ❌ Hardcoded waits (`page.waitForTimeout(2000)`)
- ❌ `try/catch` to swallow failures
- ❌ Conditional assertions (`if (x) expect(...)`)
- ❌ Business logic. Step definitions are thin glue, nothing more.
