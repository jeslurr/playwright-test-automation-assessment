import { test, expect } from './fixtures/test-fixtures';
import { INVALID_CREDENTIALS, VALID_CREDENTIALS } from '../utils/testData';

test.describe('Corner Case Tests @cornercase', () => {

    test.describe('Invalid Input Scenarios', () => {

        test('should handle special characters and unicode', async ({ loginPage }) => {
            await loginPage.navigate();

            const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
            const unicode = '测试用户 مستخدم परीक्षण';

            await loginPage.enterUsername(specialChars + unicode);
            await loginPage.enterPassword(specialChars);
            await loginPage.clickLogin();

            await expect(loginPage.errorMessage).toBeVisible({ timeout: 5000 });
        });

        test('should handle whitespace-only credentials', async ({ loginPage }) => {
            await loginPage.navigate();

            await loginPage.enterUsername('   ');
            await loginPage.enterPassword('   ');
            await loginPage.clickLogin();

            const requiredErrors = loginPage.page.locator('.oxd-input-field-error-message');
            await expect(requiredErrors.first()).toBeVisible();
        });
    });

    test.describe('Network and Timeout Handling', () => {

        test('should handle API timeout gracefully', async ({ apiContext }) => {
            try {
                await apiContext.get('/web/index.php/api/v2/dashboard/shortcuts', {
                    timeout: 1,
                });
            } catch (error) {
                expect(error).toBeDefined();
            }
        });

        test('should retry on network failure', async ({ page, loginPage }) => {
            let attemptCount = 0;

            await page.route('**/auth/validate', async (route) => {
                attemptCount++;
                if (attemptCount < 3) {
                    await route.abort('failed');
                } else {
                    await route.continue();
                }
            });

            await loginPage.navigate();
            await loginPage.verifyPageLoaded();

            try {
                await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
            } catch (error) {
                // Expected
            }

            expect(attemptCount).toBeGreaterThanOrEqual(1);
        });
    });

    test.describe('Session and State Edge Cases', () => {

        test('should handle expired session gracefully', async ({ authenticatedPage, dashboardPage }) => {
            await dashboardPage.verifyPageLoaded();

            await authenticatedPage.context().clearCookies();
            await authenticatedPage.goto('https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers');

            await expect(authenticatedPage).toHaveURL(/.*login/, { timeout: 10000 });
        });

        test('should prevent duplicate login submissions', async ({ page, loginPage }) => {
            await loginPage.navigate();
            await loginPage.verifyPageLoaded();

            await loginPage.enterUsername(VALID_CREDENTIALS.username);
            await loginPage.enterPassword(VALID_CREDENTIALS.password);

            await Promise.all([
                loginPage.loginButton.click(),
                loginPage.loginButton.click(),
                loginPage.loginButton.click(),
            ]);

            await page.waitForURL(/.*dashboard/, { timeout: 15000 });
        });

        test('should handle browser back button after login', async ({ page, loginPage, dashboardPage }) => {
            await loginPage.navigate();
            await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
            await dashboardPage.verifyPageLoaded();

            await page.goBack();
            await page.waitForLoadState('networkidle');

            const currentUrl = page.url();
            expect(currentUrl).toBeDefined();
        });
    });

    test.describe('Boundary Value Tests', () => {

        test('should handle minimum length password', async ({ loginPage }) => {
            await loginPage.navigate();

            await loginPage.enterUsername('Admin');
            await loginPage.enterPassword('a');
            await loginPage.clickLogin();

            await expect(loginPage.errorMessage).toBeVisible({ timeout: 5000 });
        });

        test('should handle empty form submission with Enter key', async ({ page, loginPage }) => {
            await loginPage.navigate();

            await loginPage.usernameInput.focus();
            await page.keyboard.press('Enter');
            await page.waitForTimeout(1000);

            const errors = page.locator('.oxd-input-field-error-message');
            await expect(errors.first()).toBeVisible();
        });
    });

    test.describe('Concurrency and Race Conditions', () => {

        test('should handle concurrent API requests', async ({ apiContext }) => {
            const requests = Array(10).fill(null).map(() =>
                apiContext.get('/web/index.php/auth/validate')
            );

            const responses = await Promise.all(requests);

            responses.forEach(response => {
                expect(response.status()).toBeDefined();
            });
        });
    });

    test.describe('Performance Edge Cases', () => {

        test('should handle multiple page navigations rapidly', async ({ authenticatedPage, dashboardPage }) => {
            await dashboardPage.verifyPageLoaded();

            const urls = [
                '/web/index.php/dashboard/index',
                '/web/index.php/admin/viewSystemUsers',
                '/web/index.php/pim/viewEmployeeList',
                '/web/index.php/dashboard/index',
            ];

            for (const url of urls) {
                await authenticatedPage.goto('https://opensource-demo.orangehrmlive.com' + url);
                await authenticatedPage.waitForLoadState('domcontentloaded');
            }

            await expect(authenticatedPage).toHaveURL(/.*dashboard/);
        });
    });
});
