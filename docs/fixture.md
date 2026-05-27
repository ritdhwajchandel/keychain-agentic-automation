# Fixture Rules

`src/fixtures/index.ts` is the single source of truth for shared test setup.

```ts
import { test as base } from 'playwright-bdd';
import { UserApiClient, type User } from '../clients/UserApiClient';
import { OrderApiClient } from '../clients/OrderApiClient';
import { CheckoutPage } from '../pages/CheckoutPage';
import { LoginPage } from '../pages/LoginPage';

type Fixtures = {
  userApi: UserApiClient;
  orderApi: OrderApiClient;
  loginPage: LoginPage;
  checkoutPage: CheckoutPage;
  authedUser: User;
};

export const test = base.extend<Fixtures>({
  userApi:      async ({ request }, use) => use(new UserApiClient(request)),
  orderApi:     async ({ request }, use) => use(new OrderApiClient(request)),
  loginPage:    async ({ page },    use) => use(new LoginPage(page)),
  checkoutPage: async ({ page },    use) => use(new CheckoutPage(page)),

  authedUser: async ({ userApi }, use) => {
    const user = await userApi.create({
      email: `test-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`,
      role: 'standard',
    });
    await use(user);
    await userApi.delete(user.id); // automatic cleanup
  },
});

export { expect } from '@playwright/test';
```

**Rules:**
- All sharing of state across steps happens through fixtures. Never through module variables. Parallel workers will otherwise collide and corrupt each other's state.
- Fixtures that allocate resources MUST clean up after `use()`.
- Test data IDs MUST be unique per scenario (timestamp + random suffix).
- Fixtures are lazy — declared but unused fixtures cost nothing. Add liberally.
