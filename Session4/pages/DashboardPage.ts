import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly urlPattern: RegExp = /.*dashboard/;
  readonly dashboardHeading: Locator;
  readonly userDropdown: Locator;
  readonly sideMenu: Locator;
  readonly logoutMenuItem: Locator;
  readonly searchInput: Locator;
  readonly quickLaunchWidget: Locator;
  readonly timeAtWorkWidget: Locator;
  readonly adminMenuItem: Locator;
  readonly pimMenuItem: Locator;
  readonly leaveMenuItem: Locator;
  readonly timeMenuItem: Locator;
  readonly recruitmentMenuItem: Locator;

  constructor(page: Page) {
    super(page);

    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown');
    this.sideMenu = page.locator('.oxd-sidepanel');
    this.searchInput = page.getByPlaceholder('Search');
    this.quickLaunchWidget = page.locator('.orangehrm-dashboard-widget-header').filter({ hasText: 'Quick Launch' });
    this.timeAtWorkWidget = page.locator('.orangehrm-dashboard-widget-header').filter({ hasText: 'Time at Work' });
    this.adminMenuItem = page.getByRole('link', { name: 'Admin' });
    this.pimMenuItem = page.getByRole('link', { name: 'PIM' });
    this.leaveMenuItem = page.getByRole('link', { name: 'Leave' });
    this.timeMenuItem = page.getByRole('link', { name: 'Time' });
    this.recruitmentMenuItem = page.getByRole('link', { name: 'Recruitment' });
    this.logoutMenuItem = page.getByRole('menuitem', { name: 'Logout' });
  }

  async verifyPageLoaded(): Promise<void> {
    await expect(this.dashboardHeading).toBeVisible({ timeout: 10000 });
    await expect(this.userDropdown).toBeVisible();
    await expect(this.sideMenu).toBeVisible();
  }

  async verifyUrl(): Promise<void> {
    await expect(this.page).toHaveURL(this.urlPattern);
  }

  async getDashboardHeading(): Promise<string> {
    return await this.getElementText(this.dashboardHeading);
  }

  async logout(): Promise<void> {
      await this.userDropdown.click();
      await this.logoutMenuItem.waitFor({ state: 'visible', timeout: 5000 });
      await this.logoutMenuItem.click();
      await this.waitForPageLoad();
  }

  async navigateToAdmin(): Promise<void> {
    await this.adminMenuItem.click();
    await this.waitForPageLoad();
  }

  async navigateToPIM(): Promise<void> {
    await this.pimMenuItem.click();
    await this.waitForPageLoad();
  }

  async navigateToLeave(): Promise<void> {
    await this.leaveMenuItem.click();
    await this.waitForPageLoad();
  }

  async navigateToTime(): Promise<void> {
    await this.timeMenuItem.click();
    await this.waitForPageLoad();
  }

  async navigateToRecruitment(): Promise<void> {
    await this.recruitmentMenuItem.click();
    await this.waitForPageLoad();
  }

  async search(searchTerm: string): Promise<void> {
    await this.searchInput.fill(searchTerm);
    await this.page.keyboard.press('Enter');
    await this.waitForPageLoad();
  }

  async isMenuItemVisible(menuName: string): Promise<boolean> {
    const menuItem = this.page.getByRole('link', { name: menuName });
    return await this.isElementVisible(menuItem);
  }

  async clickMenuItem(menuName: string): Promise<void> {
    const menuItem = this.page.getByRole('link', { name: menuName });
    await menuItem.click();
    await this.waitForPageLoad();
  }

  async getUsernameFromDropdown(): Promise<string> {
    const usernameElement = this.page.locator('.oxd-userdropdown-name');
    return await this.getElementText(usernameElement);
  }

  async isQuickLaunchVisible(): Promise<boolean> {
    return await this.isElementVisible(this.quickLaunchWidget);
  }

  async verifyUserLoggedIn(): Promise<void> {
    await expect(this.userDropdown).toBeVisible();
    await this.verifyUrl();
    await expect(this.dashboardHeading).toBeVisible();
  }
}
