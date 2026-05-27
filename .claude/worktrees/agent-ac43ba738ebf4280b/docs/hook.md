# Hook Rules (separate from steps)

Hooks live in `src/support/hooks.ts`, not scattered across step files.

```ts
import { Before, After, BeforeAll, AfterAll } from 'playwright-bdd';

BeforeAll(async () => { /* once per run: seed test DB, warm caches */ });
AfterAll(async () => { /* once per run: teardown */ });

Before({ tags: '@db' }, async ({ db }) => { await db.beginTransaction(); });
After({ tags: '@db' }, async ({ db }) => { await db.rollback(); });
```

**Rules:**
- `BeforeAll` / `AfterAll` for once-per-run setup.
- `Before` / `After` for per-scenario. Use tagged hooks (`@db`, `@browser`) for selective setup.
- Cleanup created by `Given` happens here, not in step bodies.
