# Playwright TS Framework

Playwright + TypeScript framework for **learning**, **OrangeHRM UI tests**, and **interview prep**.

- Start here: [docs/LEARN_PLAYWRIGHT_TS.md](docs/LEARN_PLAYWRIGHT_TS.md)
- Page Object Model (`pages/`)
- Custom fixtures (`fixtures/`)
- Test data (`test-data/`)
- Guided lessons (`tests/learn/`)
- OrangeHRM specs (`tests/login.spec.ts`, `tests/homepage.spec.ts`)
- Interview lab + topic specs (`interview-lab/`, `tests/interview/`)
- Interview Q&A: [docs/INTERVIEW.md](docs/INTERVIEW.md)

## Setup

```bash
npm install
npx playwright install
```

## Run tests

```bash
npm run test:learn       # TypeScript lessons (local lab)
npm run test:interview   # interview topic specs (local lab)
npm run test:orangehrm   # OrangeHRM demo site
npm test                 # all projects
npm run test:headed
npm run test:ui
npm run report
```

`playwright.config.ts` starts `interview-lab/server.mjs` on `http://127.0.0.1:4173` for the learn and interview projects.

OrangeHRM tests use `https://opensource-demo.orangehrmlive.com` (override with `BASE_URL`).

## Learn Playwright with TypeScript

Follow [docs/LEARN_PLAYWRIGHT_TS.md](docs/LEARN_PLAYWRIGHT_TS.md) in order (lessons 1–4 in `tests/learn/`), then the interview specs, then the OrangeHRM page objects. After that, use [docs/INTERVIEW.md](docs/INTERVIEW.md) for spoken Q&A.
