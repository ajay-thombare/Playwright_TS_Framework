# Playwright TS Framework

Playwright + TypeScript framework used for **OrangeHRM UI tests** and **interview preparation**.

- Page Object Model (`pages/`)
- Custom fixtures (`fixtures/`)
- Test data (`test-data/`)
- OrangeHRM specs (`tests/login.spec.ts`, `tests/homepage.spec.ts`)
- Interview lab + topic specs (`interview-lab/`, `tests/interview/`)
- Study guide: [docs/INTERVIEW.md](docs/INTERVIEW.md)

## Setup

```bash
npm install
npx playwright install
```

## Run tests

```bash
npm test                 # OrangeHRM + interview lab
npm run test:interview   # local lab only (no OrangeHRM)
npm run test:orangehrm   # OrangeHRM demo site only
npm run test:headed
npm run test:ui
npm run report
```

`playwright.config.ts` starts `interview-lab/server.mjs` on `http://127.0.0.1:4173` before the interview project runs.

OrangeHRM tests use `https://opensource-demo.orangehrmlive.com` (override with `BASE_URL`).

## Interview prep

Read [docs/INTERVIEW.md](docs/INTERVIEW.md), then open the matching spec in `tests/interview/` and explain it out loud. That folder covers locators, auto-waiting, dialogs, frames, uploads, tabs, API testing, network mocks, `storageState`, data-driven tests, `test.step`, and soft assertions.
