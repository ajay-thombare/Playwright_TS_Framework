import { expect, test } from "@playwright/test";

test("uses steps and a soft assertion in one scenario", async ({ page }) => {
  await test.step("open the locators page", async () => {
    await page.goto("/locators.html");
  });

  await test.step("check heading and status without aborting early", async () => {
    await expect.soft(page.getByRole("heading", { name: "Employee directory" })).toBeVisible();
    await expect.soft(page.getByTestId("status")).toHaveText("Ready");
  });

  await expect(page.getByLabel("Email")).toBeVisible();
});
