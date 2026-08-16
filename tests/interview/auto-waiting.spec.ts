import { expect, test } from "@playwright/test";

test("web-first assertions retry until delayed content appears", async ({ page }) => {
  await page.goto("/delayed.html");
  await page.getByRole("button", { name: "Load data" }).click();

  await expect(page.getByTestId("loaded")).toHaveText("Data loaded");
});
