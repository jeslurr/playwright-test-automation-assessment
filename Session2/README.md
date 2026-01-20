# Session 2 - API Testing with Playwright

Complete API testing project using Playwright, TypeScript, and FakeStore API.

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Configure environment variables**:
The `.env` file is already configured with:
```
BASE_URL=https://fakestoreapi.com
API_TIMEOUT=30000
MAX_RETRIES=2
```

### Run all API tests
```bash
npx playwright test tests/api/
```

### Run specific test file
```bash
npx playwright test tests/api/users.api.spec.ts
```

### Run tests with specific tag/grep
```bash
npx playwright test tests/api/ --grep "GET"
```
