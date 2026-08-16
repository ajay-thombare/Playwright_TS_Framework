import { expect, test } from "@playwright/test";

const loginCases = [
  { name: "valid credentials", username: "Admin", password: "admin123", success: true },
  { name: "invalid password", username: "Admin", password: "wrong", success: false },
];

for (const loginCase of loginCases) {
  test(`login: ${loginCase.name}`, async ({ page }) => {
    await page.goto("/login.html");
    await page.getByLabel("Username").fill(loginCase.username);
    await page.getByLabel("Password").fill(loginCase.password);
    await page.getByRole("button", { name: "Sign in" }).click();

    if (loginCase.success) {
      await expect(page).toHaveURL(/dashboard\.html/);
      await expect(page.getByTestId("welcome")).toBeVisible();
      return;
    }

    await expect(page.getByTestId("login-error")).toBeVisible();
  });
}
