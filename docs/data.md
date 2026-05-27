# Test Data Rules

- **API-first.** Setup MUST use API clients, never the UI. Logging in via the UI as setup is a fireable offense (figuratively).
- **Self-contained.** Each scenario creates and destroys its own data. No `test-user-42`. No "the order that always exists."
- **Unique by construction.** Emails, names, IDs MUST embed `Date.now()` + random suffix or a UUID.
- **Faker for realistic strings**, never hand-rolled `"test"` / `"foo"`.
- **Cleanup is mandatory.** Use fixture teardown or `After` hooks. If a test creates it, the test deletes it.
- **No production data.** Staging / preview environments only. `@prod-smoke` is read-only.
