import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { VALID_CREDENTIALS, INVALID_CREDENTIALS } from '../utils/testData';

 // HAPPY PATH TESTS

test.describe('Happy Path Tests - OrangeHRM @smoke', () => {

  test('HP-001: Successful login with valid credentials @critical', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // Act
    await test.step('Navigate to login page', async () => {
      await loginPage.navigate();
      await loginPage.verifyPageLoaded();
    });

    await test.step('Enter valid credentials and login', async () => {
      await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
    });

    // Assert
    await test.step('Verify successful login', async () => {
      await dashboardPage.verifyPageLoaded();
      await dashboardPage.verifyUrl();
      await expect(dashboardPage.dashboardHeading).toHaveText('Dashboard');
    });
  });

  test('HP-002: Navigate to different modules after login @regression', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await test.step('Login to application', async () => {
      await loginPage.navigate();
      await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
      await dashboardPage.verifyPageLoaded();
    });

    await test.step('Navigate to Admin module', async () => {
      await dashboardPage.navigateToAdmin();
      await expect(page).toHaveURL(/.*admin/);
    });

    await test.step('Navigate back to Dashboard', async () => {
      await page.goBack();
      await dashboardPage.verifyPageLoaded();
    });

    await test.step('Navigate to PIM module', async () => {
      await dashboardPage.navigateToPIM();
      await expect(page).toHaveURL(/.*pim/);
    });
  });

  test('HP-003: Complete user workflow - Login, navigate, and logout @smoke @critical', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await test.step('Step 1: Login', async () => {
      await loginPage.navigate();
      await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
      await dashboardPage.verifyUserLoggedIn();
    });

    await test.step('Step 2: Verify dashboard widgets', async () => {
      await expect(dashboardPage.dashboardHeading).toBeVisible();
      await expect(dashboardPage.userDropdown).toBeVisible();
      await expect(dashboardPage.sideMenu).toBeVisible();
    });

    await test.step('Step 3: Check menu accessibility', async () => {
      const isAdminVisible = await dashboardPage.isMenuItemVisible('Admin');
      const isPIMVisible = await dashboardPage.isMenuItemVisible('PIM');
      const isLeaveVisible = await dashboardPage.isMenuItemVisible('Leave');
      
      expect(isAdminVisible).toBeTruthy();
      expect(isPIMVisible).toBeTruthy();
      expect(isLeaveVisible).toBeTruthy();
    });

    await test.step('Step 4: Logout', async () => {
      await dashboardPage.logout();
      await loginPage.verifyUrl();
      await loginPage.verifyPageLoaded();
    });
  });
});

 // NEGATIVE PATH TESTS

test.describe('Negative Path Tests - OrangeHRM @negative', () => {

  test('NP-001: Login with invalid username @critical', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await test.step('Navigate to login page', async () => {
      await loginPage.navigate();
      await loginPage.verifyPageLoaded();
    });

    await test.step('Attempt login with invalid username', async () => {
      await loginPage.login(
        INVALID_CREDENTIALS.WRONG_USERNAME.username,
        INVALID_CREDENTIALS.WRONG_USERNAME.password
      );
    });

    await test.step('Verify error message is displayed', async () => {
      const isErrorVisible = await loginPage.isErrorMessageDisplayed();
      expect(isErrorVisible).toBeTruthy();
      
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toContain('Invalid credentials');
    });

    await test.step('Verify user remains on login page', async () => {
      await loginPage.verifyUrl();
    });
  });

  test('NP-002: Login with invalid password @critical', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await test.step('Navigate to login page', async () => {
      await loginPage.navigate();
    });

    await test.step('Attempt login with wrong password', async () => {
      await loginPage.enterUsername(INVALID_CREDENTIALS.WRONG_PASSWORD.username);
      await loginPage.enterPassword(INVALID_CREDENTIALS.WRONG_PASSWORD.password);
      await loginPage.clickLogin();
    });

    await test.step('Verify error message', async () => {
      await expect(loginPage.errorMessage).toBeVisible();
      const errorText = await loginPage.getErrorMessage();
      expect(errorText).toContain('Invalid credentials');
    });
  });

  test('NP-003: Login with both fields empty @validation @critical', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await test.step('Try to login without entering credentials', async () => {
      await loginPage.navigate();
      await loginPage.clickLogin();
    });

    await test.step('Verify validation messages for both fields', async () => {
      const errorMessages = page.locator('.oxd-input-field-error-message');
      const count = await errorMessages.count();
      expect(count).toBeGreaterThanOrEqual(1);
    });
  });
});
