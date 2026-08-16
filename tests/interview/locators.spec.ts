import { expect, test } from "@playwright/test";

test.describe("Locators", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/locators.html");
  });

  test("prefers role, label, and test id locators", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Employee directory" })).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue("ada@example.com");
    await expect(page.getByTestId("status")).toHaveText("Ready");
    await page.getByRole("button", { name: "Save employee" }).click();
  });

  test("scopes a locator to a table row", async ({ page }) => {
    const alanRow = page.getByRole("row").filter({ hasText: "Alan Turing" });

    await expect(alanRow.getByRole("cell").nth(1)).toHaveText("Security");
    await alanRow.getByRole("button", { name: "Edit" }).click();
  });
});
