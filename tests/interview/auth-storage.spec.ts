import { expect, test } from "@playwright/test";

test("reuses authentication with storageState", async ({ browser, page }) => {
  await page.goto("/login.html");
  await page.getByLabel("Username").fill("Admin");
  await page.getByLabel("Password").fill("admin123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("welcome")).toHaveText("Welcome back, Admin");

  const storagePath = test.info().outputPath("lab-auth.json");
  await page.context().storageState({ path: storagePath });

  const authenticatedContext = await browser.newContext({ storageState: storagePath });
  const dashboard = await authenticatedContext.newPage();
  await dashboard.goto("/dashboard.html");

  await expect(dashboard.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await authenticatedContext.close();
});
