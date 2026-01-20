import { test, expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { VALID_CREDENTIALS, INVALID_CREDENTIALS } from '../utils/testData';
import { LoginError, PageLoadError, TimeoutError } from '../utils/customErrors';


test.describe('Login Tests with Error Handling', () => {

  test('login with error handling and retry logic', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    try {
      await navigateWithRetry(page, loginPage, 3);
      await loginPage.verifyPageLoaded();
      await loginWithErrorHandling(loginPage, VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
      await verifyDashboardWithTimeout(dashboardPage);
    } catch (error) {
      await captureScreenshot(page, 'login-failure');
      console.error('Test failed:', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  });

  test('handle network timeout gracefully', async ({ page }) => {
    const loginPage = new LoginPage(page);

    try {
      await page.goto(loginPage.url, { timeout: 5000, waitUntil: 'networkidle' });
    } catch (error) {
      if (error instanceof Error && error.message.includes('timeout')) {
        try {
          await page.goto(loginPage.url, { timeout: 30000, waitUntil: 'domcontentloaded' });
        } catch (retryError) {
          throw new PageLoadError('Login Page', 'Network timeout even after retry');
        }
      } else {
        throw error;
      }
    }

    await loginPage.verifyPageLoaded();
  });

  test('handle invalid credentials with proper error messages', async ({ page }) => {
    const loginPage = new LoginPage(page);

    try {
      await loginPage.navigate();
      await loginPage.verifyPageLoaded();

      await loginPage.login(
        INVALID_CREDENTIALS.WRONG_PASSWORD.username,
        INVALID_CREDENTIALS.WRONG_PASSWORD.password
      );

      const isErrorVisible = await loginPage.isErrorMessageDisplayed();
      
      if (!isErrorVisible) {
        throw new LoginError('Expected error message not displayed');
      }

      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toContain('Invalid credentials');

    } catch (error) {
      await captureScreenshot(page, 'invalid-login-error');
      console.error('Error handling test failed:', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  });

  test('handle element not found with retry', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const maxRetries = 3;
    let retryCount = 0;

    await loginPage.navigate();

    while (retryCount < maxRetries) {
      try {
        await loginPage.usernameInput.waitFor({ state: 'visible', timeout: 5000 });
        break;
      } catch (error) {
        retryCount++;
        
        if (retryCount === maxRetries) {
          await captureScreenshot(page, 'element-not-found');
          throw new TimeoutError('Username field visibility', 5000 * maxRetries);
        }
        
        await page.waitForTimeout(1000);
        await page.reload();
      }
    }
  });

  test('handle multiple errors in sequence', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const errors: string[] = [];

    try {
      await loginPage.navigate();
    } catch (error) {
      errors.push(`Navigation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    try {
      await loginPage.verifyPageLoaded();
    } catch (error) {
      errors.push(`Page verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    try {
      await loginPage.enterUsername(VALID_CREDENTIALS.username);
      await loginPage.enterPassword(VALID_CREDENTIALS.password);
    } catch (error) {
      errors.push(`Form filling failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    if (errors.length > 0) {
      await captureScreenshot(page, 'multiple-errors');
      console.error('Multiple errors encountered:', errors);
      throw new Error(`Test failed with ${errors.length} errors: ${errors.join('; ')}`);
    }
  });
});

async function navigateWithRetry(page: Page, loginPage: LoginPage, maxRetries: number): Promise<void> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await loginPage.navigate();
      return;
    } catch (error) {
      if (i === maxRetries - 1) {
        throw new PageLoadError('Login Page', `Failed after ${maxRetries} attempts`);
      }
      await page.waitForTimeout(2000);
    }
  }
}

async function loginWithErrorHandling(loginPage: LoginPage, username: string, password: string): Promise<void> {
  try {
    const isUsernameVisible = await loginPage.isElementVisible(loginPage.usernameInput);
    if (!isUsernameVisible) {
      throw new LoginError('Username field not visible');
    }

    await loginPage.enterUsername(username);
    await loginPage.enterPassword(password);

    const isLoginEnabled = await loginPage.isLoginButtonEnabled();
    if (!isLoginEnabled) {
      throw new LoginError('Login button is disabled');
    }

    await loginPage.clickLogin();

  } catch (error) {
    if (error instanceof LoginError) {
      throw error;
    }
    throw new LoginError(error instanceof Error ? error.message : 'Unknown error during login');
  }
}

async function verifyDashboardWithTimeout(dashboardPage: DashboardPage): Promise<void> {
  const timeout = 15000;
  const startTime = Date.now();

  try {
    await dashboardPage.verifyPageLoaded();
  } catch (error) {
    const elapsed = Date.now() - startTime;
    throw new TimeoutError('Dashboard page load', elapsed);
  }
}

async function captureScreenshot(page: Page, filename: string): Promise<void> {
  try {
    await page.screenshot({ 
      path: `test-results/screenshots/${filename}-${Date.now()}.png`, 
      fullPage: true 
    });
  } catch (error) {
    console.error('Failed to capture screenshot:', error instanceof Error ? error.message : 'Unknown error');
  }
}
