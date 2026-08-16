import { expect, test } from "@playwright/test";
import loginData from "@data/loginData.json";

test.describe("hooks and JSON test data", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login.html");
  });

  test("fills the form from typed JSON", async ({ page }) => {
    await page.getByLabel("Username").fill(loginData.validUser.username);
    await page.getByLabel("Password").fill(loginData.validUser.password);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByTestId("welcome")).toHaveText("Welcome back, Admin");
  });
});
