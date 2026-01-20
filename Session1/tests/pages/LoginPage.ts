import { Page, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;

  readonly menuToggle = () => this.page.locator('#menu-toggle');
  readonly loginLink = () => this.page.getByRole('link', { name: 'Login' });
  readonly usernameInput = () => this.page.locator('#txt-username');
  readonly passwordInput = () => this.page.locator('#txt-password');
  readonly loginButton = () => this.page.locator('#btn-login');
  readonly errorMessage = () => this.page.locator('.text-danger');

  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    for (let i = 0; i < 2; i++) {
      try {
        await this.page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });
        return;
      } catch (error) {
        if (i === 1) throw error;
        await this.page.waitForTimeout(2000);
      }
    }
  }

  async navigateToLogin() {
    await this.menuToggle().click();
    await this.loginLink().click();
    await expect(this.page).toHaveURL(/.*profile\.php#login/);
  }

  async login(username: string, password: string) {
    await this.usernameInput().fill(username);
    await this.passwordInput().fill(password);
    await this.loginButton().click();
    await this.page.waitForLoadState('load');
  }

  async performFullLogin(username: string, password: string) {
    await this.goto();
    await this.navigateToLogin();
    await this.login(username, password);
  }

  async verifyLoginErrorMessage(expectedMessage: string) {
    await expect(this.errorMessage()).toBeVisible();
    await expect(this.errorMessage()).toContainText(expectedMessage);
  }

  async verifyOnLoginPage() {
    await expect(this.page).toHaveURL(/.*profile\.php#login/);
    await expect(this.page.locator('h2')).toContainText('Login');
  }
}
