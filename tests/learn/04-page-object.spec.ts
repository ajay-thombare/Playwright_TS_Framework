import { expect, test } from "@playwright/test";
import { LabLoginPage } from "@pages/LabLoginPage";
import loginData from "@data/loginData.json";

test("logs in through a typed page object", async ({ page }) => {
  const loginPage = new LabLoginPage(page);

  await loginPage.goto();
  await loginPage.signIn(loginData.validUser.username, loginData.validUser.password);

  await expect(loginPage.welcome).toBeVisible();
});

test("shows an error through the same page object", async ({ page }) => {
  const loginPage = new LabLoginPage(page);

  await loginPage.goto();
  await loginPage.signIn(
    loginData.invalidUser.username,
    loginData.invalidUser.password,
  );

  await expect(loginPage.error).toBeVisible();
});
