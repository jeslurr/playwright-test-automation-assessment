import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';

test.describe('Login Functionality Tests', () => {
  let loginPage: LoginPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    await loginPage.goto();
  });

  test.describe('Positive Login Scenarios', () => {
    test('should successfully login with valid credentials', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('John Doe', 'ThisIsNotAPassword');

      await homePage.verifyUserIsLoggedIn();
      await expect(page.locator('h2')).toContainText('Make Appointment');
    });

    test('should allow user to logout after successful login', async ({ page }) => {
      await loginPage.performFullLogin('John Doe', 'ThisIsNotAPassword');
      await homePage.verifyUserIsLoggedIn();

      await homePage.logout();

      await expect(page).toHaveURL('/');
      await expect(page.locator('h1')).toContainText('CURA Healthcare Service');
    });

    test('should preserve session and allow navigation after login', async ({ page }) => {
      await loginPage.performFullLogin('John Doe', 'ThisIsNotAPassword');
      await homePage.verifyUserIsLoggedIn();

      await page.locator('#menu-toggle').click();
      await page.getByRole('link', { name: 'History' }).click();

      await expect(page).toHaveURL(/.*history\.php#history/);
    });
  });

  test.describe('Negative Login Scenarios', () => {
    test('should show error with invalid username', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('InvalidUser', 'ThisIsNotAPassword');

      await loginPage.verifyLoginErrorMessage('Login failed! Please ensure the username and password are valid');
      await loginPage.verifyOnLoginPage();
    });

    test('should show error with invalid password', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('John Doe', 'WrongPassword123');

      await loginPage.verifyLoginErrorMessage('Login failed! Please ensure the username and password are valid');
      await loginPage.verifyOnLoginPage();
    });

    test('should show error with empty username', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('', 'ThisIsNotAPassword');

      await loginPage.verifyLoginErrorMessage('Login failed! Please ensure the username and password are valid');
    });

    test('should show error with empty password', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('John Doe', '');

      await loginPage.verifyLoginErrorMessage('Login failed! Please ensure the username and password are valid');
    });

    test('should show error with both fields empty', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('', '');

      await loginPage.verifyLoginErrorMessage('Login failed! Please ensure the username and password are valid');
    });

    test('should show error with case-sensitive password', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('John Doe', 'thisisnotapassword');

      await loginPage.verifyLoginErrorMessage('Login failed! Please ensure the username and password are valid');
    });

    test('should show error with spaces in credentials', async ({ page }) => {
      await loginPage.navigateToLogin();
      await loginPage.login('  John Doe  ', '  ThisIsNotAPassword  ');

      await loginPage.verifyLoginErrorMessage('Login failed! Please ensure the username and password are valid');
    });

    test.skip('should not allow access to appointment page without login', async ({ page }) => {
      await page.goto('/#appointment');
      await expect(page).toHaveURL(/.*profile\.php#login/);
    });
  });

  test.describe('Login UI Validation', () => {
    test('should display login form elements correctly', async ({ page }) => {
      await loginPage.navigateToLogin();

      await expect(loginPage.usernameInput()).toBeVisible();
      await expect(loginPage.passwordInput()).toBeVisible();
      await expect(loginPage.loginButton()).toBeVisible();
      
      await expect(page.locator('label[for="txt-username"]')).toHaveText('Username');
      await expect(page.locator('label[for="txt-password"]')).toHaveText('Password');
    });

    test('should have password field masked', async ({ page }) => {
      await loginPage.navigateToLogin();

      await expect(loginPage.passwordInput()).toHaveAttribute('type', 'password');
    });

  });
});
