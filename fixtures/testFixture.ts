import { test as base } from "@playwright/test";
import { HomePage } from "@pages/HomePage";
import { LoginPage } from "@pages/LoginPage";

type AppFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
};

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});

export { expect } from "@playwright/test";
