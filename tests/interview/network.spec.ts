import { expect, test } from "@playwright/test";

test("page.route mocks an API the UI depends on", async ({ page }) => {
  await page.route("**/api/users", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ id: 99, name: "Grace Hopper" }]),
    });
  });

  await page.goto("/users.html");

  await expect(page.getByTestId("user-list")).toHaveText("Grace Hopper");
});
