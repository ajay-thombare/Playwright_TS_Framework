import { expect, test } from "@playwright/test";

test("interacts with an iframe through frameLocator", async ({ page }) => {
  await page.goto("/frames.html");

  const editor = page.frameLocator('iframe[title="Note editor"]');
  await editor.getByLabel("Frame note").fill("Interview note");
  await editor.getByRole("button", { name: "Save note" }).click();

  await expect(editor.getByTestId("frame-status")).toHaveText("Note saved");
});
