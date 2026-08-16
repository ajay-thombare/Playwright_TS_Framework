import { expect, test } from "@playwright/test";

test("opens the lab and checks the heading", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Playwright Interview Lab");
  await expect(page.getByRole("heading", { name: "Playwright Interview Lab" })).toBeVisible();
});
