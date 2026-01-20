import { test, expect, Page } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { AppointmentPage } from './pages/AppointmentPage';
import { HomePage } from './pages/HomePage';

test.describe('Make Appointment Functionality Tests', () => {
  let loginPage: LoginPage;
  let appointmentPage: AppointmentPage;
  let homePage: HomePage;

  // Helper function to login before each appointment test
  const performLogin = async (page: Page) => {
    loginPage = new LoginPage(page);
    await loginPage.performFullLogin('John Doe', 'ThisIsNotAPassword');
  };

  test.beforeEach(async ({ page }) => {
    appointmentPage = new AppointmentPage(page);
    homePage = new HomePage(page);
    await performLogin(page);
    await appointmentPage.verifyOnAppointmentPage();
  });

  test.describe('Positive Appointment Scenarios', () => {
    test('should successfully book appointment with Tokyo facility and Medicare', async ({ page }) => {
      // Fill appointment form
      await appointmentPage.fillAndBookAppointment({
        facility: 'Tokyo CURA Healthcare Center',
        readmission: true,
        program: 'Medicare',
        visitDate: '25/01/2026',
        comment: 'Regular checkup for health monitoring'
      });

      // Verify appointment confirmation
      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Tokyo CURA Healthcare Center',
        readmission: 'Yes',
        program: 'Medicare',
        visitDate: '25/01/2026',
        comment: 'Regular checkup for health monitoring'
      });
    });

    test('should successfully book appointment with Hongkong facility and Medicaid', async ({ page }) => {
      await appointmentPage.fillAndBookAppointment({
        facility: 'Hongkong CURA Healthcare Center',
        readmission: false,
        program: 'Medicaid',
        visitDate: '15/02/2026',
        comment: 'First time visit for consultation'
      });

      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Hongkong CURA Healthcare Center',
        readmission: 'No',
        program: 'Medicaid',
        visitDate: '15/02/2026',
        comment: 'First time visit for consultation'
      });
    });

    test('should successfully book appointment with Seoul facility and None program', async ({ page }) => {
      await appointmentPage.fillAndBookAppointment({
        facility: 'Seoul CURA Healthcare Center',
        program: 'None',
        visitDate: '10/03/2026',
        comment: 'Emergency consultation needed'
      });

      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Seoul CURA Healthcare Center',
        readmission: 'No',
        program: 'None',
        visitDate: '10/03/2026',
        comment: 'Emergency consultation needed'
      });
    });

    test('should book appointment without hospital readmission', async ({ page }) => {
      await appointmentPage.selectFacility('Tokyo CURA Healthcare Center');
      await appointmentPage.checkHospitalReadmission(false);
      await appointmentPage.selectHealthcareProgram('Medicare');
      await appointmentPage.enterVisitDate('20/01/2026');
      await appointmentPage.enterComment('Follow-up appointment');
      await appointmentPage.bookAppointment();

      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Tokyo CURA Healthcare Center',
        readmission: 'No',
        program: 'Medicare',
        visitDate: '20/01/2026',
        comment: 'Follow-up appointment'
      });
    });

    test('should book appointment with minimal comment', async ({ page }) => {
      await appointmentPage.fillAndBookAppointment({
        facility: 'Tokyo CURA Healthcare Center',
        program: 'Medicare',
        visitDate: '28/01/2026',
        comment: 'Urgent'
      });

      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Tokyo CURA Healthcare Center',
        program: 'Medicare',
        visitDate: '28/01/2026',
        comment: 'Urgent'
      });
    });

    test('should book appointment with long comment', async ({ page }) => {
      const longComment = 'This is a detailed medical history. Patient has been experiencing symptoms for the past few weeks including headaches, dizziness, and fatigue. Requesting comprehensive health examination and blood work.';
      
      await appointmentPage.fillAndBookAppointment({
        facility: 'Hongkong CURA Healthcare Center',
        readmission: true,
        program: 'Medicaid',
        visitDate: '05/02/2026',
        comment: longComment
      });

      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Hongkong CURA Healthcare Center',
        readmission: 'Yes',
        program: 'Medicaid',
        visitDate: '05/02/2026',
        comment: longComment
      });
    });

  });

  test.describe('Appointment Form Validation', () => {
    test('should display all appointment form fields', async ({ page }) => {
      await expect(appointmentPage.facilityDropdown()).toBeVisible();
      await expect(appointmentPage.hospitalReadmissionCheckbox()).toBeVisible();
      await expect(appointmentPage.medicareRadio()).toBeVisible();
      await expect(appointmentPage.medicaidRadio()).toBeVisible();
      await expect(appointmentPage.noneRadio()).toBeVisible();
      await expect(appointmentPage.visitDateInput()).toBeVisible();
      await expect(appointmentPage.commentTextarea()).toBeVisible();
      await expect(appointmentPage.bookAppointmentButton()).toBeVisible();
    });

    test('should have default facility selected', async ({ page }) => {
      // Verify default facility is Tokyo
      const selectedValue = await appointmentPage.facilityDropdown().inputValue();
      await expect(selectedValue).toBe('Tokyo CURA Healthcare Center');
    });

    test('should have all three facilities available', async ({ page }) => {
      const facilities = await page.locator('#combo_facility option').allTextContents();
      
      expect(facilities).toContain('Tokyo CURA Healthcare Center');
      expect(facilities).toContain('Hongkong CURA Healthcare Center');
      expect(facilities).toContain('Seoul CURA Healthcare Center');
    });

    test('should allow date picker interaction', async ({ page }) => {
      await appointmentPage.visitDateInput().click();
      
      const datepicker = page.locator('.datepicker');
      const isDatepickerVisible = await datepicker.isVisible().catch(() => false);
      const isInputFocused = await appointmentPage.visitDateInput().evaluate(el => document.activeElement === el);
      
      expect(isDatepickerVisible || isInputFocused).toBeTruthy();
    });

    test('should have readmission checkbox unchecked by default', async ({ page }) => {
      await expect(appointmentPage.hospitalReadmissionCheckbox()).not.toBeChecked();
    });

    test('should allow toggling readmission checkbox', async ({ page }) => {
      await appointmentPage.hospitalReadmissionCheckbox().check();
      await expect(appointmentPage.hospitalReadmissionCheckbox()).toBeChecked();
      
      await appointmentPage.hospitalReadmissionCheckbox().uncheck();
      await expect(appointmentPage.hospitalReadmissionCheckbox()).not.toBeChecked();
    });
  });

  test.describe('Complete End-to-End Appointment Flow', () => {
    test('should complete full user journey: login -> book appointment -> view history', async ({ page }) => {
      // User is already logged in from beforeEach hook
      
      // Book an appointment
      await appointmentPage.fillAndBookAppointment({
        facility: 'Tokyo CURA Healthcare Center',
        readmission: true,
        program: 'Medicare',
        visitDate: '30/01/2026',
        comment: 'Annual physical examination'
      });

      // Verify confirmation
      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Tokyo CURA Healthcare Center',
        readmission: 'Yes',
        program: 'Medicare',
        visitDate: '30/01/2026',
        comment: 'Annual physical examination'
      });

      // Navigate to history page
      await page.locator('#menu-toggle').click();
      await page.getByRole('link', { name: 'History' }).click();
      
      // Verify appointment appears in history
      await expect(page).toHaveURL(/.*history\.php#history/);
      await expect(page.locator('.panel-info').first()).toContainText('Tokyo CURA Healthcare Center');
    });

    test('should allow booking multiple appointments in same session', async ({ page }) => {
      // Book first appointment
      await appointmentPage.fillAndBookAppointment({
        facility: 'Tokyo CURA Healthcare Center',
        program: 'Medicare',
        visitDate: '25/01/2026',
        comment: 'First appointment'
      });

      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Tokyo CURA Healthcare Center',
        program: 'Medicare',
        visitDate: '25/01/2026',
        comment: 'First appointment'
      });

      await page.locator('#menu-toggle').click();
      await page.getByRole('link', { name: 'Home', exact: true }).click();
      await page.locator('#btn-make-appointment').click();

      // Book second appointment
      await appointmentPage.fillAndBookAppointment({
        facility: 'Hongkong CURA Healthcare Center',
        program: 'Medicaid',
        visitDate: '05/02/2026',
        comment: 'Second appointment'
      });

      await appointmentPage.verifyAppointmentConfirmation({
        facility: 'Hongkong CURA Healthcare Center',
        program: 'Medicaid',
        visitDate: '05/02/2026',
        comment: 'Second appointment'
      });
    });

    
  });

  test.describe('Appointment Navigation Tests', () => {
    test('should allow user to logout from appointment confirmation page', async ({ page }) => {
      // Book appointment
      await appointmentPage.fillAndBookAppointment({
        facility: 'Tokyo CURA Healthcare Center',
        program: 'Medicare',
        visitDate: '25/01/2026',
        comment: 'Test'
      });

      await homePage.logout();

      await expect(page).toHaveURL('/');
    });

    test('should maintain appointment form state while filling', async ({ page }) => {
      // Fill form partially
      await appointmentPage.selectFacility('Seoul CURA Healthcare Center');
      await appointmentPage.checkHospitalReadmission(true);
      await appointmentPage.selectHealthcareProgram('Medicaid');

      const facilityValue = await appointmentPage.facilityDropdown().inputValue();
      expect(facilityValue).toBe('Seoul CURA Healthcare Center');
      
      await expect(appointmentPage.hospitalReadmissionCheckbox()).toBeChecked();
      await expect(appointmentPage.medicaidRadio()).toBeChecked();
    });
  });
});
