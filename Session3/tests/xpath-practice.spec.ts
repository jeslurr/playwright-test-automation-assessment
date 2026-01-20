import { test, expect, Page } from '@playwright/test';

test.describe('XPath Practice', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
  });

  test('Basic Selectors', async ({ page }) => {
    const usernameByName = page.locator("xpath=//input[@name='username']");
    await expect(usernameByName).toBeVisible();

    const usernameByPlaceholder = page.locator("xpath=//input[@placeholder='Username']");
    await expect(usernameByPlaceholder).toBeVisible();

    const loginButton = page.locator("xpath=//button[@class='oxd-button oxd-button--medium oxd-button--main orangehrm-login-button']");
    await expect(loginButton).toBeVisible();
  });

  test('contains() Function', async ({ page }) => {
    const usernameInput = page.locator("xpath=//input[contains(@class, 'oxd-input')]");
    await expect(usernameInput.first()).toBeVisible();

    const passwordField = page.locator("xpath=//input[contains(@name, 'password')]");
    await expect(passwordField).toBeVisible();

    const loginButton = page.locator("xpath=//button[contains(text(), 'Login')]");
    await expect(loginButton).toBeVisible();

    const forgotPassword = page.locator("xpath=//p[contains(text(), 'Forgot')]");
    await expect(forgotPassword).toBeVisible();
  });

  test('text() Function', async ({ page }) => {
    const loginButton = page.locator("xpath=//button[text()=' Login ']");
    await expect(loginButton).toBeVisible();

    const loginButtonNormalized = page.locator("xpath=//button[normalize-space()='Login']");
    await expect(loginButtonNormalized).toBeVisible();
  });

  test('starts-with() Function', async ({ page }) => {
    const inputField = page.locator("xpath=//input[starts-with(@name, 'user')]");
    await expect(inputField).toBeVisible();

    const oxdElements = page.locator("xpath=//*[starts-with(@class, 'oxd-')]");
    expect(await oxdElements.count()).toBeGreaterThan(0);
  });

  test('Multiple Conditions (AND)', async ({ page }) => {
    const usernameInput = page.locator("xpath=//input[@name='username' and @placeholder='Username']");
    await expect(usernameInput).toBeVisible();

    const passwordInput = page.locator("xpath=//input[@type='password' and contains(@class, 'oxd-input')]");
    await expect(passwordInput).toBeVisible();
  });

  test('Multiple Conditions (OR)', async ({ page }) => {
    const inputFields = page.locator("xpath=//input[@placeholder='Username' or @placeholder='Password']");
    expect(await inputFields.count()).toBe(2);
  });

  test('Parent-Child Relationships', async ({ page }) => {
    const directChild = page.locator("xpath=//div[@class='orangehrm-login-slot']/div");
    expect(await directChild.count()).toBeGreaterThan(0);

    const descendant = page.locator("xpath=//div[@class='orangehrm-login-slot']//input");
    expect(await descendant.count()).toBeGreaterThan(0);

    const parent = page.locator("xpath=//input[@name='username']/parent::div");
    await expect(parent).toBeVisible();

    const ancestor = page.locator("xpath=//input[@name='username']/ancestor::form");
    await expect(ancestor).toBeVisible();
  });

  test('Sibling Relationships', async ({ page }) => {
    const followingSibling = page.locator("xpath=//input[@name='username']/following-sibling::input");
    await expect(followingSibling).toBeVisible();

    const precedingSibling = page.locator("xpath=//input[@name='password']/preceding-sibling::input");
    await expect(precedingSibling).toBeVisible();
  });

  test('Index-based Selection', async ({ page }) => {
    const firstInput = page.locator("xpath=(//input[contains(@class, 'oxd-input')])[1]");
    await expect(firstInput).toBeVisible();

    const lastInput = page.locator("xpath=(//input[contains(@class, 'oxd-input')])[last()]");
    await expect(lastInput).toBeVisible();

    const secondInput = page.locator("xpath=(//input[contains(@class, 'oxd-input')])[position()=2]");
    await expect(secondInput).toBeVisible();
  });

  test('Advanced Techniques', async ({ page }) => {
    const notHidden = page.locator("xpath=//input[not(@type='hidden')]");
    expect(await notHidden.count()).toBeGreaterThan(0);

    const multipleClasses = page.locator("xpath=//button[contains(@class, 'oxd-button') and contains(@class, 'orangehrm-login-button')]");
    await expect(multipleClasses).toBeVisible();

    const dynamicElement = page.locator("xpath=//*[contains(@class, 'oxd') and @type]");
    expect(await dynamicElement.count()).toBeGreaterThan(0);
  });

  test('Practical Use Cases', async ({ page }) => {
    await page.locator("xpath=//input[@placeholder='Username']").fill('Admin');
    await page.locator("xpath=//input[@placeholder='Password']").fill('admin123');
    await page.locator("xpath=//button[normalize-space()='Login']").click();
    
    await page.waitForLoadState('networkidle');
    
    const dashboardHeading = page.locator("xpath=//h6[normalize-space()='Dashboard']");
    await expect(dashboardHeading).toBeVisible();
  });
});
