import { Page, expect } from '@playwright/test';

export class HomePage {
  readonly page: Page;

  readonly menuToggle = () => this.page.locator('#menu-toggle');
  readonly makeAppointmentButton = () => this.page.locator('#btn-make-appointment');
  readonly logoutLink = () => this.page.getByRole('link', { name: 'Logout' });

  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('/');
  }

  async verifyOnHomePage() {
    await expect(this.page).toHaveURL('/');
    await expect(this.makeAppointmentButton()).toBeVisible();
  }

  async logout() {
    await this.menuToggle().click();
    await this.logoutLink().click();
  }

  async verifyUserIsLoggedIn() {
    await expect(this.page).toHaveURL(/.*#appointment/);
  }
}
