import { test, expect } from './fixtures/test-fixtures';
import { VALID_CREDENTIALS } from '../utils/testData';

test.describe('UI and API Integration @e2e', () => {

    test('should complete login journey and validate via API', async ({
        page,
        loginPage,
        dashboardPage,
        apiContext
    }) => {
        await loginPage.navigate();
        await loginPage.verifyPageLoaded();
        await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);

        await dashboardPage.verifyPageLoaded();
        await dashboardPage.verifyUrl();
        await expect(dashboardPage.dashboardHeading).toHaveText('Dashboard');

        const cookies = await page.context().cookies();
        const cookieHeader = cookies.map(c => `${c.name}=${c.value}`).join('; ');

        const response = await apiContext.get('/web/index.php/api/v2/dashboard/shortcuts', {
            headers: { 'Cookie': cookieHeader },
        });

        expect(response.ok()).toBeTruthy();
        expect(response.status()).toBe(200);

        const responseBody = await response.json();
        expect(responseBody).toHaveProperty('data');
    });

    test('should navigate menus and verify system health via API', async ({
        authenticatedPage,
        dashboardPage,
        apiContext
    }) => {
        await dashboardPage.verifyPageLoaded();

        expect(await dashboardPage.isMenuItemVisible('Admin')).toBeTruthy();
        expect(await dashboardPage.isMenuItemVisible('PIM')).toBeTruthy();

        const cookies = await authenticatedPage.context().cookies();
        const cookieHeader = cookies.map(c => `${c.name}=${c.value}`).join('; ');

        const apiResponse = await apiContext.get('/web/index.php/api/v2/pim/employees', {
            headers: { 'Cookie': cookieHeader },
            params: { limit: 5, offset: 0 },
        });

        expect(apiResponse.status()).toBe(200);
        const employeeData = await apiResponse.json();
        expect(employeeData).toHaveProperty('data');
    });


    test('should apply for leave and validate via API', async ({
        page,
        loginPage,
        dashboardPage,
        apiContext
    }) => {
        await loginPage.navigate();
        await loginPage.verifyPageLoaded();
        await loginPage.login(VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);

        await dashboardPage.verifyPageLoaded();
        await expect(dashboardPage.dashboardHeading).toHaveText('Dashboard');

        await dashboardPage.clickMenuItem('Leave');
        await page.waitForURL(/.*leave/, { timeout: 15000 });

        const applyButton = page.getByRole('link', { name: 'Apply' });
        await applyButton.click();
        await page.waitForURL(/.*applyLeave/, { timeout: 15000 });

        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(2000);

        const leaveTypeDropdown = page.locator('.oxd-select-text').first();
        await leaveTypeDropdown.click();

        const leaveTypeOption = page.locator('.oxd-select-dropdown .oxd-select-option').first();
        await leaveTypeOption.click();
        await page.waitForTimeout(1000);

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateFormatted = tomorrow.toISOString().split('T')[0];

        const fromDateInput = page.locator('input[placeholder="yyyy-dd-mm"]').first();
        await fromDateInput.fill(dateFormatted);

        const toDateInput = page.locator('input[placeholder="yyyy-dd-mm"]').nth(1);
        await toDateInput.fill(dateFormatted);

        const commentsTextarea = page.locator('textarea.oxd-textarea');
        await commentsTextarea.fill('E2E Test - Medical appointment');

        const submitButton = page.getByRole('button', { name: 'Apply' });
        await submitButton.click();
        await page.waitForTimeout(3000);

        const myLeaveLink = page.getByRole('link', { name: 'My Leave' });
        await myLeaveLink.click();
        await page.waitForURL(/.*viewLeaveList/, { timeout: 10000 });

        const cookies = await page.context().cookies();
        const cookieHeader = cookies.map(c => `${c.name}=${c.value}`).join('; ');

        const leaveListResponse = await apiContext.get('/web/index.php/api/v2/leave/leaves', {
            headers: { 'Cookie': cookieHeader },
            params: { limit: 10, offset: 0 },
        });

        expect(leaveListResponse.status()).toBe(200);
        const leaveData = await leaveListResponse.json();
        expect(leaveData).toHaveProperty('data');

        if (leaveData.data && leaveData.data.length > 0) {
            expect(leaveData.data[0]).toHaveProperty('id');
            expect(leaveData.data[0]).toHaveProperty('dates');
            expect(leaveData.data[0]).toHaveProperty('leaveType');
        }
    });

});
