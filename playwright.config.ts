import { defineConfig, devices } from "@playwright/test";
import { env } from "@utils/env";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: true,
  retries: 1,
  workers: 4,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  webServer: {
    command: "node interview-lab/server.mjs",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    {
      name: "chromium",
      testIgnore: /tests\/(interview|learn)\//,
      use: {
        ...devices["Desktop Chrome"],
        baseURL: env.baseUrl,
      },
    },
    {
      name: "learn",
      testMatch: /tests\/learn\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://127.0.0.1:4173",
      },
    },
    {
      name: "interview-lab",
      testMatch: /tests\/interview\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://127.0.0.1:4173",
      },
    },
  ],
  outputDir: "test-results",
});
