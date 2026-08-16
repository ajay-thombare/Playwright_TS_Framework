import { expect, Locator, Page, test } from "@playwright/test";

function emailField(page: Page): Locator {
  return page.getByLabel("Email");
}

test("uses typed Page and Locator helpers", async ({ page }) => {
  await page.goto("/locators.html");

  const email: Locator = emailField(page);
  await expect(email).toHaveValue("ada@example.com");

  const alan: Locator = page.getByRole("row").filter({ hasText: "Alan Turing" });
  await expect(alan.getByRole("cell").nth(1)).toHaveText("Security");
});
