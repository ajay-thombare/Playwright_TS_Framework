# Learn Playwright with TypeScript

Work through this file in order. Each lesson is a real spec in `tests/learn/` that you run against the local interview lab. After the lessons, use the OrangeHRM tests (`pages/`, `fixtures/`) as the “production-style” framework, then [INTERVIEW.md](./INTERVIEW.md) for Q&A.

## Setup

```bash
npm install
npx playwright install
npm run test:learn
```

`playwright.config.ts` starts `interview-lab/server.mjs` on `http://127.0.0.1:4173`. You do not start the lab yourself.

Useful commands while learning:

```bash
npx playwright test tests/learn/01-first-test.spec.ts --project=learn
npx playwright test --project=learn --headed
npx playwright test --project=learn --ui
npx playwright test --project=learn --debug
```

## TypeScript you need for Playwright

Playwright tests are **async functions**. Almost every browser call returns a `Promise`, so you `await` it.

| TS idea | How it shows up |
| --- | --- |
| `async` / `await` | `test("name", async ({ page }) => { await page.goto("/"); })` |
| Type inference | `page` is already a `Page`; you rarely annotate it |
| Explicit types | `readonly username: Locator` on page objects |
| Generics | `base.extend<AppFixtures>({ ... })` in `fixtures/testFixture.ts` |
| Path aliases | `@pages/*`, `@data/*` in `tsconfig.json` |
| JSON modules | `import loginData from "@data/loginData.json"` (`resolveJsonModule`) |

Playwright compiles the specs for you. You do not run `tsc` before tests. `tsconfig.json` still matters: it gives the editor and Playwright the same path aliases and `strict` checking.

## How a test is typed

```ts
import { expect, test } from "@playwright/test";

test("opens the lab", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Playwright Interview Lab" })).toBeVisible();
});
```

- `test` registers a test with the runner.
- `{ page }` is a **fixture**. Playwright creates a fresh browser context and tab, then types `page` as `Page`.
- `expect` is Playwright’s assertion library. Locator assertions **retry** until `expect.timeout` (5 seconds in this repo).

Built-in fixtures you will use: `page`, `context`, `browser`, `request`, `browserName`.

## Lesson 1 — first test

File: `tests/learn/01-first-test.spec.ts`

What to notice:

- `page.goto("/")` uses the project `baseURL` (`http://127.0.0.1:4173`).
- `getByRole("heading", { name: "..." })` is a **locator**. It is not the element yet; Playwright looks it up when you assert or click.
- `toHaveTitle` and `toBeVisible` are web-first assertions.

Run it, then change the heading name to something wrong and watch the failure. That timeout error is the assertion retrying, not a crash on the first miss.

## Lesson 2 — locators and types

File: `tests/learn/02-locators-and-types.spec.ts`

What to notice:

- `Page` and `Locator` are imported from `@playwright/test`.
- A helper can take `page: Page` and return `Locator`. TypeScript then autocompletes `.fill()`, `.click()`, `.getByRole()`.
- `.filter({ hasText: "Alan Turing" })` narrows a locator. Playwright is **strict**: two `Edit` buttons would throw unless you scope to a row.

Preferred locators, in order:

1. `getByRole`
2. `getByLabel`
3. `getByPlaceholder` / `getByText`
4. `getByTestId`
5. CSS / XPath only when the DOM has no accessible name

OrangeHRM example: `pages/LoginPage.ts` uses `getByRole("heading", { name: "Login" })` and `input[name='username']`.

## Lesson 3 — hooks and test data

File: `tests/learn/03-hooks-and-data.spec.ts`

What to notice:

- `test.describe` groups tests.
- `test.beforeEach` runs before every test in that group. Use it for navigation, not for sharing a logged-in `page` across tests (each test still gets its own `page`).
- JSON imported via `@data/loginData.json` is typed as the object shape TypeScript infers from the file.

`utils/env.ts` is the same idea for config: `process.env.BASE_URL ?? "https://opensource-demo.orangehrmlive.com"`.

## Lesson 4 — page objects in TypeScript

Files: `pages/LabLoginPage.ts`, `tests/learn/04-page-object.spec.ts`

Pattern:

```ts
export class LabLoginPage {
  readonly page: Page;
  readonly username: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByLabel("Username");
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
```

- Locators are created in the constructor (cheap, lazy).
- User flows are methods (`signIn`). Specs describe behavior, not CSS.
- `Promise<void>` documents that callers must `await`.

Then look at the real framework:

- `pages/LoginPage.ts` / `pages/HomePage.ts` — OrangeHRM POM
- `fixtures/testFixture.ts` — injects page objects so specs write `async ({ loginPage, homePage })`
- `tests/login.spec.ts` / `tests/homepage.spec.ts` — behavior specs

Fixture typing (the part interviewers ask about):

```ts
type AppFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
};

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});
```

The generic `AppFixtures` is how TypeScript knows `{ loginPage }` exists. Specs must import `test` from `@fixtures/testFixture`, not from `@playwright/test`.

## Config, projects, and path aliases

`playwright.config.ts`:

- `defineConfig` gives typed config (unknown keys fail in the editor).
- `projects` split **learn**, **interview-lab**, and **chromium** (OrangeHRM). Each can override `baseURL`.
- `webServer` starts the lab before tests.

`tsconfig.json` `paths`:

```json
"@pages/*": ["pages/*"],
"@utils/*": ["utils/*"],
"@fixtures/*": ["fixtures/*"],
"@data/*": ["test-data/*"]
```

Imports look like `import { LoginPage } from "@pages/LoginPage"`. If an alias fails in the editor but tests run, restart the TS server; Playwright and `tsconfig` share those paths.

## Actions, waits, and assertions cheat sheet

```ts
await page.goto("/login.html");
await page.getByLabel("Username").fill("Admin");
await page.getByRole("button", { name: "Sign in" }).click();
await expect(page).toHaveURL(/dashboard\.html/);
await expect(page.getByTestId("welcome")).toBeVisible();
```

Do **not** use `page.waitForTimeout(5000)` to wait for UI. Use `expect(locator).toBeVisible()` or `toHaveURL`.

Common assertions: `toBeVisible`, `toHaveText`, `toHaveValue`, `toHaveCount`, `toHaveURL`, `toHaveTitle`, `toBeEnabled`, `toBeHidden`.

## After the four lessons

Run these in this order and read the spec next to the guide section:

| Next skill | Command / file |
| --- | --- |
| Auto-waiting | `tests/interview/auto-waiting.spec.ts` |
| Dialogs | `tests/interview/dialogs.spec.ts` |
| Frames | `tests/interview/frames.spec.ts` |
| Upload | `tests/interview/upload.spec.ts` |
| Tabs | `tests/interview/tabs.spec.ts` |
| API (`request`) | `tests/interview/api.spec.ts` |
| Network mock | `tests/interview/network.spec.ts` |
| `storageState` | `tests/interview/auth-storage.spec.ts` |
| OrangeHRM POM | `npm run test:orangehrm` |

Debugging: `--ui` (best for learning), `--debug`, `npx playwright show-report`, traces on retry (`trace: "on-first-retry"`).

## Mini exercises

Do these on a branch; keep lessons green.

1. In lesson 1, assert that the **Locators** link is visible (`getByRole("link", { name: "Locators" })`).
2. In lesson 2, assert Ada’s team is `Platform` using a row filter.
3. Add a `LabLoginPage.isErrorVisible()` method that returns `Promise<boolean>` and use it in lesson 4.
4. Extend `fixtures/testFixture.ts` with `labLoginPage: LabLoginPage` and rewrite lesson 4 to `async ({ labLoginPage })`.

When you can explain fixtures, locators, and POM from this repo without looking at notes, switch to [INTERVIEW.md](./INTERVIEW.md).
