export const URLS = {
  BASE_URL: 'https://opensource-demo.orangehrmlive.com',
  LOGIN_URL: 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login',
  DASHBOARD_URL: 'https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index'
};

export const VALID_CREDENTIALS = {
  username: 'Admin',
  password: 'admin123'
};

export const INVALID_CREDENTIALS = {
  WRONG_USERNAME: {
    username: 'InvalidUser',
    password: 'admin123'
  },
  WRONG_PASSWORD: {
    username: 'Admin',
    password: 'wrongpassword'
  },
  EMPTY_USERNAME: {
    username: '',
    password: 'admin123'
  },
  EMPTY_PASSWORD: {
    username: 'Admin',
    password: ''
  },
  BOTH_EMPTY: {
    username: '',
    password: ''
  },
  SQL_INJECTION: {
    username: "admin' OR '1'='1",
    password: "admin' OR '1'='1"
  },
  SPECIAL_CHARACTERS: {
    username: 'Admin@#$%',
    password: 'Pass@#$%'
  }
};

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid credentials',
  REQUIRED_FIELD: 'Required'
};

export const TIMEOUTS = {
  SHORT: 5000,
  MEDIUM: 10000,
  LONG: 30000
};

export const MENU_ITEMS = {
  ADMIN: 'Admin',
  PIM: 'PIM',
  LEAVE: 'Leave',
  TIME: 'Time',
  RECRUITMENT: 'Recruitment',
  MY_INFO: 'My Info',
  PERFORMANCE: 'Performance',
  DASHBOARD: 'Dashboard',
  DIRECTORY: 'Directory',
  MAINTENANCE: 'Maintenance',
  CLAIM: 'Claim',
  BUZZ: 'Buzz'
};

export const PAGE_TITLES = {
  LOGIN: 'OrangeHRM',
  DASHBOARD: 'OrangeHRM'
};
