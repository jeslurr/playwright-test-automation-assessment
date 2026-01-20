import { defineConfig, devices } from '@playwright/test';


export default defineConfig({
  testDir: './tests',
    timeout: 60 * 1000,
  expect: {
    timeout: 15 * 1000,
  },

  /* Run tests in files in parallel */
  fullyParallel: true,
  
  forbidOnly: !!process.env.CI,
  
  /* Retry on CI */
  retries: process.env.CI ? 3 : 2,
  
  workers: process.env.CI ? 2 : 4,
  
  maxFailures: process.env.CI ? 10 : undefined,
  
  /* Reporter to use */
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['list'], 
  ],
  
  outputDir: 'test-results/artifacts',
  
  use: {
    /* Base URL */
    baseURL: 'https://opensource-demo.orangehrmlive.com',

    trace: 'retain-on-failure',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',
    
    /* Browser viewport */
    viewport: { width: 1280, height: 720 },
    
    /* Action timeout */
    actionTimeout: 15 * 1000,
    
    /* Navigation timeout */
    navigationTimeout: 30 * 1000, 
    
    /* Ignore HTTPS errors */
    ignoreHTTPSErrors: true,
    
    /* Headless mode */
    headless: true, 
    
    /* Locale and timezone */
    locale: 'en-US',
    timezoneId: 'America/New_York',
    
    permissions: [], 
    
    acceptDownloads: true,
  },
  
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: ['--disable-dev-shm-usage', '--no-sandbox'],
        },
      },
    },

    // // Uncomment to enable Firefox testing
    // {
    //   name: 'firefox',
    //   use: { 
    //     ...devices['Desktop Firefox'],
    //     // Firefox-specific settings for E2E tests
    //     launchOptions: {
    //       firefoxUserPrefs: {
    //         'media.navigator.streams.fake': true,
    //         'media.navigator.permission.disabled': true,
    //       },
    //     },
    //   },
    // },

    // // Uncomment to enable WebKit (Safari) testing
    // {
    //   name: 'webkit',
    //   use: { 
    //     ...devices['Desktop Safari'],
    //     // Safari-specific settings
    //   },
    // },

    // // Mobile Browsers
    // {
    //   name: 'Mobile Chrome',
    //   use: { 
    //     ...devices['Pixel 5'],
    //   },
    // },
    
    // {
    //   name: 'Mobile Safari',
    //   use: { 
    //     ...devices['iPhone 12'],
    //   },
    // },

    // // Branded Browsers
    // {
    //   name: 'Microsoft Edge',
    //   use: { 
    //     ...devices['Desktop Edge'], 
    //     channel: 'msedge' 
    //   },
    // },
    
    // {
    //   name: 'Google Chrome',
    //   use: { 
    //     ...devices['Desktop Chrome'], 
    //     channel: 'chrome' 
    //   },
    // },
  ],
});
