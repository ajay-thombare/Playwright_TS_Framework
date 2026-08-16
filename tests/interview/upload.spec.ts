import path from "node:path";
import { expect, test } from "@playwright/test";

test("uploads a file with setInputFiles", async ({ page }) => {
  await page.goto("/upload.html");

  const resumePath = path.join(process.cwd(), "test-data", "resume.txt");
  await page.getByLabel("Resume").setInputFiles(resumePath);

  await expect(page.getByTestId("file-name")).toHaveText("resume.txt");
});
