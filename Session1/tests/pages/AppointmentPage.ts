import { Page, expect } from '@playwright/test';

export class AppointmentPage {
  readonly page: Page;

  // Locators
  readonly facilityDropdown = () => this.page.locator('#combo_facility');
  readonly hospitalReadmissionCheckbox = () => this.page.locator('#chk_hospotal_readmission');
  readonly medicareRadio = () => this.page.locator('#radio_program_medicare');
  readonly medicaidRadio = () => this.page.locator('#radio_program_medicaid');
  readonly noneRadio = () => this.page.locator('#radio_program_none');
  readonly visitDateInput = () => this.page.locator('#txt_visit_date');
  readonly commentTextarea = () => this.page.locator('#txt_comment');
  readonly bookAppointmentButton = () => this.page.locator('#btn-book-appointment');
 
  readonly confirmationHeading = () => this.page.locator('h2');
  readonly facilityValue = () => this.page.locator('#facility');
  readonly readmissionValue = () => this.page.locator('#hospital_readmission');
  readonly programValue = () => this.page.locator('#program');
  readonly visitDateValue = () => this.page.locator('#visit_date');
  readonly commentValue = () => this.page.locator('#comment');

  constructor(page: Page) {
    this.page = page;
  }

  async verifyOnAppointmentPage() {
    await expect(this.page).toHaveURL(/.*#appointment/, { timeout: 10000 });
    const heading = this.page.locator('h2');
    await heading.waitFor({ state: 'visible', timeout: 10000 });
    await expect(heading).toContainText('Make Appointment');
  }

  async selectFacility(facility: string) {
    await this.facilityDropdown().selectOption(facility);
  }

  async checkHospitalReadmission(check: boolean = true) {
    if (check) {
      await this.hospitalReadmissionCheckbox().check();
    } else {
      await this.hospitalReadmissionCheckbox().uncheck();
    }
  }

  async selectHealthcareProgram(program: 'Medicare' | 'Medicaid' | 'None') {
    switch (program) {
      case 'Medicare':
        await this.medicareRadio().check();
        break;
      case 'Medicaid':
        await this.medicaidRadio().check();
        break;
      case 'None':
        await this.noneRadio().check();
        break;
    }
  }

  async enterVisitDate(date: string) {
    await this.visitDateInput().clear();
    await this.visitDateInput().type(date);
  }

  async enterComment(comment: string) {
    await this.commentTextarea().fill(comment);
  }

  async bookAppointment() {
    await this.bookAppointmentButton().click();
    await this.page.waitForURL(/.*appointment\.php#summary/, { timeout: 10000 });
  }

  async fillAndBookAppointment(options: {
    facility: string;
    readmission?: boolean;
    program: 'Medicare' | 'Medicaid' | 'None';
    visitDate: string;
    comment: string;
  }) {
    await this.verifyOnAppointmentPage();
    
    await this.selectFacility(options.facility);
    
    if (options.readmission !== undefined) {
      await this.checkHospitalReadmission(options.readmission);
    }
    
    await this.selectHealthcareProgram(options.program);
    
    await this.enterVisitDate(options.visitDate);
    
    await this.enterComment(options.comment);
    
    await this.page.waitForTimeout(500);
    
    await this.bookAppointment();
  }

  async verifyAppointmentConfirmation(expectedData: {
    facility: string;
    readmission?: string;
    program: string;
    visitDate: string;
    comment: string;
  }) {
    await expect(this.page).toHaveURL(/.*appointment\.php#summary/, { timeout: 10000 });
    await expect(this.confirmationHeading()).toContainText('Appointment Confirmation');
    
    await expect(this.facilityValue()).toHaveText(expectedData.facility);
    
    if (expectedData.readmission) {
      await expect(this.readmissionValue()).toHaveText(expectedData.readmission);
    }
    
    await expect(this.programValue()).toHaveText(expectedData.program);
    await expect(this.visitDateValue()).toHaveText(expectedData.visitDate);
    await expect(this.commentValue()).toHaveText(expectedData.comment);
  }
}
