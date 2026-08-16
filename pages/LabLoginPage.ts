import { Locator, Page } from "@playwright/test";

/** Minimal page object used by the TypeScript learning lessons. */
export class LabLoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;
  readonly welcome: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByLabel("Username");
    this.password = page.getByLabel("Password");
    this.submit = page.getByRole("button", { name: "Sign in" });
    this.error = page.getByTestId("login-error");
    this.welcome = page.getByTestId("welcome");
  }

  async goto(): Promise<void> {
    await this.page.goto("/login.html");
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
