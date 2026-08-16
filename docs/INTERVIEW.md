# Playwright interview study guide

Use this repository as a talking sample: OrangeHRM tests show a Page Object framework, and `tests/interview` shows the topics interviewers most often ask you to explain or code live.

If you are still learning Playwright + TypeScript, finish [LEARN_PLAYWRIGHT_TS.md](./LEARN_PLAYWRIGHT_TS.md) first.

## How to study

1. Read this file once end to end.
2. Run `npm run test:interview` and open each spec while you read the matching section.
3. Run `npm run test:orangehrm` and walk through `pages/`, `fixtures/`, and `playwright.config.ts`.
4. Practice answering out loud in 60–90 seconds per question, then point at the file that proves it.

Suggested order: architecture → locators → auto-waiting → runner/config → POM/fixtures → auth → API/network → debugging → comparison questions.

## Architecture

Playwright models a real browser session in three layers:

- **Browser**: the launched Chromium, Firefox, or WebKit process.
- **BrowserContext**: an isolated profile (cookies, storage, permissions). Tests usually get a fresh context, which is why tests do not leak login state by default.
- **Page**: a tab inside a context.

Say this in interviews: “I isolate tests with contexts, not by quitting the browser every time. That is faster than Selenium’s typical one-driver-per-test model and still keeps cookies separate.”

Related APIs: `browser.newContext()`, `context.newPage()`, and the built-in `page` fixture.

## Locators vs selectors

Prefer **locators** (`page.getByRole()`, `getByLabel()`, `getByTestId()`) over raw CSS/XPath strings.

- Locators are lazy: they find the element at action time, not at creation time.
- Playwright locators are **strict**. Two matches throw unless you narrow with `.filter()`, `.nth()`, or a more specific role/name.
- User-facing locators survive CSS refactors better than `.oxd-button--medium`.

This repo:

- OrangeHRM pages mix roles (`getByRole("heading", { name: "Login" })`) with stable attributes (`input[name='username']`).
- Interview lab: `tests/interview/locators.spec.ts`.

If asked about XPath: “I can use it, but I treat it as a last resort.”

## Auto-waiting and assertions

Playwright **auto-waits** before actions: visible, stable, enabled, and receiving events. You almost never need `waitForTimeout`.

**Web-first assertions** such as `expect(locator).toBeVisible()` retry until the expect timeout (5s in this config). That is how you wait for SPAs like OrangeHRM after login.

Demo: `tests/interview/auto-waiting.spec.ts` clicks a button that injects text after 800ms. The assertion still passes.

Actionability checks to mention: attached, visible, stable (not animating), enabled, editable, and receives pointer events.

## Test runner and config

Important `playwright.config.ts` fields to be ready to explain:

| Field | What to say |
| --- | --- |
| `testDir` | Where specs live |
| `timeout` | Per-test limit |
| `expect.timeout` | Assertion retry window |
| `fullyParallel` | Files and tests can run in parallel |
| `retries` | Flake cushion, usually on CI |
| `workers` | Parallel processes |
| `use.baseURL` | Prefix for `page.goto("/path")` |
| `use.trace` / `screenshot` / `video` | Artifacts on failure |
| `projects` | Browsers, devices, or suites (this repo: OrangeHRM vs interview lab) |
| `webServer` | Starts the local interview lab before tests |

Scripts:

```bash
npx playwright test
npx playwright test tests/login.spec.ts
npx playwright test --project=interview-lab
npx playwright test --headed
npx playwright test --ui
npx playwright test --debug
npx playwright test --grep "valid login"
```

Hooks: `test.beforeEach`, `test.beforeAll`, `test.afterEach`, `test.afterAll`. `beforeAll` is shared in a worker; do not put per-test page setup there unless you understand worker scope.

Annotations: `test.skip`, `test.fixme`, `test.slow`, `test.only` (never commit `only`).

## Page Object Model and fixtures

POM: locators and user actions live in page classes; specs describe behavior.

This framework:

- `pages/LoginPage.ts`, `pages/HomePage.ts`
- `fixtures/testFixture.ts` extends Playwright’s `test` with `loginPage` and `homePage`
- Specs import `test` and `expect` from the fixture, not from `@playwright/test`, so they receive those objects automatically

Fixture sketch:

```ts
export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});
```

Interview follow-up: fixtures can also set up auth, APIs, or fake clocks. `storageState` is the usual auth fixture pattern at scale.

## Authentication

Three patterns, increasing speed:

1. UI login in `beforeEach` (current OrangeHRM homepage tests). Clearest, slowest.
2. UI login once in a setup project, then `storageState` for later tests.
3. API login, then inject cookies/storage.

Demo: `tests/interview/auth-storage.spec.ts` logs in, writes storage, opens a new context, and hits `/dashboard.html` without the login form.

OrangeHRM talking point: “I would keep login *tests* on an unauthenticated project, and give dashboard tests a saved session.”

## API testing and network mocking

Playwright includes an API client: the `request` fixture. You can assert status, headers, and JSON without a browser.

- API demo: `tests/interview/api.spec.ts`
- UI mock demo: `tests/interview/network.spec.ts` uses `page.route` to fulfill `/api/users`

Say: “I use `request` for contract/API checks and `page.route` when the UI should see a controlled backend (errors, empty lists, slow responses).”

Other network APIs: `page.waitForResponse()`, `route.continue()`, `route.abort()`, HAR replay.

## Frames, dialogs, files, tabs

These are classic live-coding prompts:

| Topic | API | Spec |
| --- | --- | --- |
| iframe | `page.frameLocator()` | `tests/interview/frames.spec.ts` |
| alert/confirm | `page.on("dialog")` / `page.once` | `tests/interview/dialogs.spec.ts` |
| file upload | `setInputFiles()` | `tests/interview/upload.spec.ts` |
| new tab | `page.waitForEvent("popup")` | `tests/interview/tabs.spec.ts` |

Register the dialog handler **before** the click that opens it.

## Data-driven tests, steps, soft asserts

- Generate tests from a table: `tests/interview/data-driven.spec.ts`
- `test.step()` names a section in the report/trace
- `expect.soft()` continues after a failure so you collect several UI checks, then fail the test at the end

OrangeHRM already data-drives credentials via `test-data/loginData.json`.

## Debugging and reporting

Be ready to name these tools:

- **UI mode**: `npx playwright test --ui` — watch, time-travel, pick locators
- **Inspector / debug**: `npx playwright test --debug` or `PWDEBUG=1`
- **Trace viewer**: `npx playwright show-trace` — DOM snapshots, network, actions
- **HTML report**: `npx playwright show-report`
- **Codegen**: `npx playwright codegen <url>` — starting point, then clean into POM
- `page.pause()` in a headed test

This config records trace on first retry, screenshot and video on failure.

## Playwright vs Selenium vs Cypress

A concise answer:

- **Playwright**: auto-wait, isolated contexts, native parallel workers, Chromium/Firefox/WebKit, API testing, tracing, one runner.
- **Selenium**: widest language/grid ecosystem; historically more manual waits and heavier session setup.
- **Cypress**: excellent DX in Chrome-family; historically one tab, more limited multi-tab/cross-origin and parallel story unless you add paid/cloud pieces.

Do not trash other tools. Say you pick Playwright for modern web apps when you want speed, isolation, and first-party traces.

## Live coding prompts (practice)

1. Write a valid/invalid login test (see `tests/login.spec.ts`).
2. Wait for a dashboard URL with a web-first assertion, not `sleep`.
3. Mock an API and assert the UI (`network.spec.ts`).
4. Handle an iframe (`frames.spec.ts`).
5. Upload a file (`upload.spec.ts`).
6. Explain how you would stop logging in through the UI for 200 tests (`auth-storage.spec.ts`).

## Rapid-fire answers

**What is a locator?** A query object that resolves elements at action/assertion time, with auto-wait and strict mode.

**Why not `waitForTimeout`?** It is a fixed sleep. Assertions and locators wait for the actual condition and fail with a useful timeout.

**What is strict mode?** If a locator matches more than one element, Playwright throws instead of using the first match silently.

**BrowserContext vs Page?** Context is the incognito profile; page is a tab.

**How do tests run in parallel?** Each worker gets its own worker process and usually its own context. `fullyParallel: true` also parallelizes tests inside a file.

**How do you handle flakiness?** Prefer role locators, web-first asserts, network idle only when needed, retries on CI, traces, and mock unstable third parties.

**How do you test multiple browsers?** Add `projects` for firefox and webkit (commented in this config).

**Can Playwright test APIs?** Yes, `request` context, including authenticated storage from a UI/API login.

**How do you run in CI?** `npx playwright install --with-deps`, HTML/JUnit reporter, upload `playwright-report` and traces as artifacts.

**What is codegen?** A recorder. You rewrite generated selectors into POM and roles before merging.

**Difference between `toBeVisible` and `toBeAttached`?** Attached means in the DOM; visible means not `display:none` / hidden / collapsed.

**How do you read a download?** `page.waitForEvent("download")` then `download.saveAs()`.

**How do you set geolocation or permissions?** `context.grantPermissions` / project `use` options.

**What is `test.describe.configure({ mode: "serial" })`?** Tests in that group run in order and stop on first failure. Use sparingly (dependent flows).

## Map of this repository

| Path | Interview use |
| --- | --- |
| `playwright.config.ts` | Runner, projects, artifacts, webServer |
| `pages/` | POM |
| `fixtures/testFixture.ts` | Custom fixtures |
| `utils/env.ts` | Environment config |
| `test-data/` | Externalized test data |
| `tests/login.spec.ts` | UI validation and negative tests |
| `tests/homepage.spec.ts` | `beforeEach` login + POM |
| `tests/interview/` | Live-coding patterns against the local lab |
| `interview-lab/` | Tiny app: locators, dialogs, frames, upload, API, auth |
