import { test as base, Page, APIRequestContext } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { VALID_CREDENTIALS } from '../../utils/testData';

type MyFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
    authenticatedPage: Page;
    apiContext: APIRequestContext;
};

export const test = base.extend<MyFixtures>({
    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await use(loginPage);
    },

    dashboardPage: async ({ page }, use) => {
        const dashboardPage = new DashboardPage(page);
        await use(dashboardPage);
    },

    authenticatedPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);
        await page.waitForURL(/.*dashboard/, { timeout: 10000 });
        await use(page);

        try {
            const dashboardPage = new DashboardPage(page);
            await dashboardPage.logout();
        } catch (error) {

        }
    },

    apiContext: async ({ playwright }, use) => {
        const context = await playwright.request.newContext({
            baseURL: 'https://opensource-demo.orangehrmlive.com',
            extraHTTPHeaders: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        });

        await use(context);
        await context.dispose();
    },
});

export { expect } from '@playwright/test';
