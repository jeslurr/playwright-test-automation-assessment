
# Session 1 Activity - UI and E2E Test Automation

This project contains automated tests for the CURA Healthcare Service demo application using Playwright.

## Application Under Test
- **URL**: https://katalon-demo-cura.herokuapp.com/
- **Demo Credentials**: 
  - Username: `John Doe`
  - Password: `ThisIsNotAPassword`

## Test Coverage

### Login Tests (`login.spec.ts`)

#### Positive Scenarios:
- ✅ Successful login with valid credentials
- ✅ Logout functionality after login
- ✅ Session preservation and navigation

#### Negative Scenarios:
- ❌ Invalid username
- ❌ Invalid password
- ❌ Empty username field
- ❌ Empty password field
- ❌ Both fields empty
- ❌ Case-sensitive password validation
- ❌ Credentials with spaces
- ❌ Unauthorized access to protected pages

#### UI Validation:
- ✅ Login form elements display correctly
- ✅ Password field is masked
- ✅ Demo credentials hint is visible

### Appointment Tests (`appointment.spec.ts`)

#### Positive Scenarios:
- ✅ Book appointment with Tokyo facility and Medicare
- ✅ Book appointment with Hongkong facility and Medicaid
- ✅ Book appointment with Seoul facility and None program
- ✅ Book appointment without hospital readmission
- ✅ Book appointment with minimal comment
- ✅ Book appointment with long comment
- ✅ Navigation after booking

#### Form Validation:
- ✅ All form fields display correctly
- ✅ Default facility selection
- ✅ All facilities available in dropdown
- ✅ Date picker interaction
- ✅ Readmission checkbox behavior
- ✅ Form state maintenance

#### End-to-End Flows:
- ✅ Complete journey: Login → Book → View History
- ✅ Multiple appointments in same session
- ✅ Logout from confirmation page
- ✅ Form state preservation

### Installation

1. Navigate to project directory:
```powershell
cd Session1
```

2. Install dependencies:
```powershell
npm install
```

3. Install Playwright browsers:
```powershell
npx playwright install
```

## Running Tests

### Run all tests:
```powershell
npx playwright test
```

### Run specific test file:
```powershell
npx playwright test tests/login.spec.ts
npx playwright test tests/appointment.spec.ts
```

### Run tests in headed mode (see browser):
```powershell
npx playwright test --headed
```

### Run tests in UI mode (interactive):
```powershell
npx playwright test --ui
```

### Run tests in specific browser:
```powershell
npx playwright test --project=chromium
```

### Run tests with debugging:
```powershell
npx playwright test --debug
```

## Viewing Test Results

### View HTML report:
```powershell
npx playwright show-report
```