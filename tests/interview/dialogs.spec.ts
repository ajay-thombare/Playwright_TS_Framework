import { expect, test } from "@playwright/test";

test("accepts an alert dialog", async ({ page }) => {
  await page.goto("/dialogs.html");

  page.once("dialog", async (dialog) => {
    expect(dialog.type()).toBe("alert");
    expect(dialog.message()).toBe("Saved");
    await dialog.accept();
  });

  await page.getByRole("button", { name: "Show alert" }).click();
  await expect(page.getByTestId("dialog-result")).toHaveText("Alert accepted");
});

test("dismisses a confirm dialog", async ({ page }) => {
  await page.goto("/dialogs.html");

  page.once("dialog", async (dialog) => {
    expect(dialog.type()).toBe("confirm");
    await dialog.dismiss();
  });

  await page.getByRole("button", { name: "Show confirm" }).click();
  await expect(page.getByTestId("dialog-result")).toHaveText("Cancelled");
});
