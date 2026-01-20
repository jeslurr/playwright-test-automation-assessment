import { test, expect } from '@playwright/test';

// Generated using Playwright Codegen
test('recorded login flow - OrangeHRM', async ({ page }) => {
  await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
  await page.waitForLoadState('networkidle');

  await page.getByPlaceholder('Username').click();
  await page.getByPlaceholder('Username').fill('Admin');

  await page.getByPlaceholder('Password').click();
  await page.getByPlaceholder('Password').fill('admin123');

  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.locator('.oxd-userdropdown')).toBeVisible();
});
