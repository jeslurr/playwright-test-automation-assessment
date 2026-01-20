import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { VALID_CREDENTIALS } from '../utils/testData';

test.describe('OrangeHRM - Login Tests (POM)', () => {
  
  test('successful login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.navigate();
    await loginPage.verifyPageLoaded();
    await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);

    await dashboardPage.verifyPageLoaded();
    await dashboardPage.verifyUrl();
    await expect(dashboardPage.dashboardHeading).toHaveText('Dashboard');
    await dashboardPage.verifyUserLoggedIn();
  });

  test('successful login with explicit steps using POM', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.navigate();
    await loginPage.enterUsername(VALID_CREDENTIALS.username);
    await loginPage.enterPassword(VALID_CREDENTIALS.password);
    await loginPage.clickLogin();

    await dashboardPage.verifyPageLoaded();
    
    const headingText = await dashboardPage.getDashboardHeading();
    expect(headingText).toBe('Dashboard');
  });

  test('verify menu items after login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.navigate();
    await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);

    await dashboardPage.verifyPageLoaded();

    expect(await dashboardPage.isMenuItemVisible('Admin')).toBeTruthy();
    expect(await dashboardPage.isMenuItemVisible('PIM')).toBeTruthy();
    expect(await dashboardPage.isMenuItemVisible('Leave')).toBeTruthy();
  });

  test('logout after successful login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.navigate();
    await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
    await dashboardPage.verifyPageLoaded();

    await dashboardPage.logout();

    await loginPage.verifyUrl();
    await loginPage.verifyPageLoaded();
  });
});
