import { expect, test } from "@playwright/test";

test("waits for a popup tab and continues on the new page", async ({ page }) => {
  await page.goto("/tabs.html");

  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Open directory in new tab" }).click();
  const directoryPage = await popupPromise;

  await expect(directoryPage.getByRole("heading", { name: "Employee directory" })).toBeVisible();
});
