
// Custom Error Classes for Test Framework

export class PageLoadError extends Error {
  constructor(pageName: string, details?: string) {
    super(`Failed to load ${pageName}${details ? `: ${details}` : ''}`);
    this.name = 'PageLoadError';
  }
}

export class ElementNotFoundError extends Error {
  constructor(elementName: string, details?: string) {
    super(`Element "${elementName}" not found${details ? `: ${details}` : ''}`);
    this.name = 'ElementNotFoundError';
  }
}

export class LoginError extends Error {
  constructor(details: string) {
    super(`Login failed: ${details}`);
    this.name = 'LoginError';
  }
}

export class NavigationError extends Error {
  constructor(targetPage: string, details?: string) {
    super(`Failed to navigate to ${targetPage}${details ? `: ${details}` : ''}`);
    this.name = 'NavigationError';
  }
}

export class TimeoutError extends Error {
  constructor(action: string, timeout: number) {
    super(`Timeout waiting for ${action} after ${timeout}ms`);
    this.name = 'TimeoutError';
  }
}

export class ValidationError extends Error {
  constructor(field: string, expectedValue: any, actualValue: any) {
    super(`Validation failed for "${field}". Expected: "${expectedValue}", Actual: "${actualValue}"`);
    this.name = 'ValidationError';
  }
}
