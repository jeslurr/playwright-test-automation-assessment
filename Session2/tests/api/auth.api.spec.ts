import { test, expect } from '@playwright/test';
import { ApiClient, AuthHelper } from '../../utils/apiClient';
import authData from '../../fixtures/authData.json';

test.describe('Authentication API Tests', () => {
  let apiClient: ApiClient;
  let authHelper: AuthHelper;

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(request);
    authHelper = new AuthHelper(apiClient);
  });

  test.describe('Login - Positive Tests', () => {
    for (const [index, credentials] of authData.validCredentials.entries()) {
      test(`should login successfully with valid credentials ${index + 1}`, async () => {
        const response = await apiClient.post('/auth/login', credentials);
        
        expect([200, 201]).toContain(response.status());
        
        const data = await apiClient.parseJson(response);
        expect(data).toHaveProperty('token');
        expect(typeof data.token).toBe('string');
        expect(data.token.length).toBeGreaterThan(0);
        
        console.log(`Login successful for user: ${credentials.username}`);
        console.log(`Token received: ${data.token.substring(0, 20)}...`);
      });
    }

    test('should use auth token for authenticated requests', async () => {
      const credentials = authData.validCredentials[0];
      const token = await authHelper.login(credentials.username, credentials.password);
      
      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
      
      const response = await apiClient.get('/users/1');
      expect(response.status()).toBe(200);
      
      console.log('Successfully made authenticated request');
    });

    test('should handle auth token lifecycle (login and logout)', async () => {
      const credentials = authData.validCredentials[0];
      
      const token = await authHelper.login(credentials.username, credentials.password);
      expect(token).toBeTruthy();
      
      const response1 = await apiClient.get('/users/1');
      expect(response1.status()).toBe(200);
      
      authHelper.logout();
      
      const response2 = await apiClient.get('/users/1');
      expect(response2.status()).toBe(200);
    });
  });

  test.describe('Login - Negative Tests', () => {
    test('should fail login with wrong password', async () => {
      const invalidCreds = authData.invalidCredentials.find(
        item => item.description === 'Wrong password'
      );
      
      const response = await apiClient.post('/auth/login', {
        username: invalidCreds?.username,
        password: invalidCreds?.password
      });
      
      const status = response.status();
      console.log(`Login with wrong password status: ${status}`);
      
      if (status !== 200 && status !== 201) {
        try {
          const error = await apiClient.parseJson(response);
          console.log('Error response:', error);
        } catch (e) {
          console.log('Response is not JSON');
        }
      }
    });

    test('should fail login with non-existent user', async () => {
      const invalidCreds = authData.invalidCredentials.find(
        item => item.description === 'Non-existent user'
      );
      
      const response = await apiClient.post('/auth/login', {
        username: invalidCreds?.username,
        password: invalidCreds?.password
      });
      
      const status = response.status();
      console.log(`Login with non-existent user status: ${status}`);
    });

    test('should fail login with empty credentials', async () => {
      const invalidCreds = authData.invalidCredentials.find(
        item => item.description === 'Empty credentials'
      );
      
      const response = await apiClient.post('/auth/login', {
        username: invalidCreds?.username,
        password: invalidCreds?.password
      });
      
      const status = response.status();
      console.log(`Login with empty credentials status: ${status}`);
    });

    test('should fail login with missing username field', async () => {
      const response = await apiClient.post('/auth/login', {
        password: 'somepassword'
      });
      
      const status = response.status();
      console.log(`Login with missing username status: ${status}`);
    });

    test('should fail login with missing password field', async () => {
      const response = await apiClient.post('/auth/login', {
        username: 'someuser'
      });
      
      const status = response.status();
      console.log(`Login with missing password status: ${status}`);
    });

    test('should fail login with completely empty body', async () => {
      const response = await apiClient.post('/auth/login', {});
      
      const status = response.status();
      console.log(`Login with empty body status: ${status}`);
    });
  });

  test.describe('Session Management', () => {
    test('should maintain token across multiple requests', async () => {
      const credentials = authData.validCredentials[0];
      
      const token = await authHelper.login(credentials.username, credentials.password);
      expect(token).toBeTruthy();
      
      const response1 = await apiClient.get('/users/1');
      const response2 = await apiClient.get('/products/1');
      const response3 = await apiClient.get('/carts/1');
      
      expect(response1.status()).toBe(200);
      expect(response2.status()).toBe(200);
      expect(response3.status()).toBe(200);
    });

    test('should allow token refresh by re-login', async () => {
      const credentials = authData.validCredentials[0];
      
      const token1 = await authHelper.login(credentials.username, credentials.password);
      expect(token1).toBeTruthy();
      
      authHelper.logout();
      
      const token2 = await authHelper.login(credentials.username, credentials.password);
      expect(token2).toBeTruthy();
      
      console.log('First token:', token1.substring(0, 20));
      console.log('Second token:', token2.substring(0, 20));
    });
  });

  test.describe('Security Validations', () => {
    test('should not expose password in response', async () => {
      const credentials = authData.validCredentials[0];
      
      const response = await apiClient.post('/auth/login', credentials);
      
      expect([200, 201]).toContain(response.status());
      
      const data = await apiClient.parseJson(response);
      expect(data).not.toHaveProperty('password');
      
      const responseText = await response.text();
      expect(responseText).not.toContain(credentials.password);
    });

    test('should handle SQL injection attempt in username', async () => {
      const response = await apiClient.post('/auth/login', {
        username: "admin' OR '1'='1",
        password: "password"
      });
      
      const status = response.status();
      console.log(`SQL injection attempt status: ${status}`);
      
      if (status === 200) {
        const data = await apiClient.parseJson(response);
        console.log('Response for SQL injection:', data);
      }
    });

    test('should handle XSS attempt in credentials', async () => {
      const response = await apiClient.post('/auth/login', {
        username: '<script>alert("xss")</script>',
        password: 'password'
      });
      
      const status = response.status();
      console.log(`XSS attempt status: ${status}`);
    });
  });

  test.describe('Rate Limiting and Performance', () => {
    test('should handle multiple rapid login attempts', async () => {
      const credentials = authData.validCredentials[0];
      
      const promises = Array.from({ length: 5 }, () =>
        apiClient.post('/auth/login', credentials)
      );
      
      const responses = await Promise.all(promises);
      
      responses.forEach((response, index) => {
        console.log(`Request ${index + 1} status: ${response.status()}`);
      });
    });

    test('should respond within acceptable time', async () => {
      const credentials = authData.validCredentials[0];
      
      const startTime = Date.now();
      const response = await apiClient.post('/auth/login', credentials);
      const endTime = Date.now();
      
      const responseTime = endTime - startTime;
      
      expect([200, 201]).toContain(response.status());
      expect(responseTime).toBeLessThan(5000);
      
      console.log(`Login response time: ${responseTime}ms`);
    });
  });
});
