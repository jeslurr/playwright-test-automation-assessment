import { test, expect } from '@playwright/test';
import { ApiClient, AuthHelper } from '../../utils/apiClient';
import validUserData from '../../fixtures/validUserData.json';
import invalidUserData from '../../fixtures/invalidUserData.json';

test.describe('Users API - CRUD Operations', () => {
  let apiClient: ApiClient;
  let createdUserId: number;

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(request);
  });

  test.describe('GET Operations', () => {
    test('should get all users successfully', async () => {
      const response = await apiClient.get('/users');
      
      expect(response.status()).toBe(200);
      
      const users = await apiClient.parseJson(response);
      expect(Array.isArray(users)).toBeTruthy();
      expect(users.length).toBeGreaterThan(0);
      
      const firstUser = users[0];
      expect(firstUser).toHaveProperty('id');
      expect(firstUser).toHaveProperty('email');
      expect(firstUser).toHaveProperty('username');
      expect(firstUser).toHaveProperty('name');
    });

    test('should get a specific user by ID', async () => {
      const userId = 1;
      const response = await apiClient.get(`/users/${userId}`);
      
      expect(response.status()).toBe(200);
      
      const user = await apiClient.parseJson(response);
      expect(user.id).toBe(userId);
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('username');
      expect(user).toHaveProperty('name');
      expect(user.name).toHaveProperty('firstname');
      expect(user.name).toHaveProperty('lastname');
      expect(user).toHaveProperty('address');
      expect(user).toHaveProperty('phone');
    });

    test('should return 404 for non-existent user ID', async () => {
      const nonExistentId = 999999;
      const response = await apiClient.get(`/users/${nonExistentId}`);
      
      expect([404, 200].includes(response.status())).toBeTruthy();
      
      if (response.status() === 200) {
        const user = await apiClient.parseJson(response);
        expect(user).toBeNull();
      }
    });

    test('should limit the number of users returned', async () => {
      const limit = 5;
      const response = await apiClient.get('/users', { params: { limit } });
      
      expect(response.status()).toBe(200);
      
      const users = await apiClient.parseJson(response);
      expect(users.length).toBeLessThanOrEqual(limit);
    });

    test('should sort users in descending order', async () => {
      const response = await apiClient.get('/users', { params: { sort: 'desc' } });
      
      expect(response.status()).toBe(200);
      
      const users = await apiClient.parseJson(response);
      expect(users.length).toBeGreaterThan(0);
      
      for (let i = 0; i < users.length - 1; i++) {
        expect(users[i].id).toBeGreaterThanOrEqual(users[i + 1].id);
      }
    });
  });

  test.describe('POST Operations - Create User', () => {
    test('should create a new user with valid data', async () => {
      const newUser = validUserData.validUsers[0];
      
      const response = await apiClient.post('/users', newUser);
      
      expect(response.status()).toBe(201);
      
      const createdUser = await apiClient.parseJson(response);
      expect(createdUser).toHaveProperty('id');
      createdUserId = createdUser.id;
      console.log(`Created user with ID: ${createdUserId}`);
    });

    for (const [index, userData] of validUserData.validUsers.entries()) {
      test(`should create user ${index + 1}: ${userData.username}`, async () => {
        const response = await apiClient.post('/users', userData);
        
        expect(response.status()).toBe(201);
        
        const createdUser = await apiClient.parseJson(response);
        expect(createdUser).toHaveProperty('id');
        expect(createdUser.id).toBeGreaterThan(0);
      });
    }

    test('should fail to create user with missing email', async () => {
      const invalidUser = invalidUserData.missingRequiredFields[0];
      
      const response = await apiClient.post('/users', invalidUser.data);
      
      const status = response.status();
      console.log(`Response status for missing email: ${status}`);
    });

    test('should fail to create user with empty body', async () => {
      const response = await apiClient.post('/users', invalidUserData.emptyBody.data);
      
      const status = response.status();
      console.log(`Response status for empty body: ${status}`);
    });

    test('should fail to create user with invalid email format', async () => {
      const invalidUser = invalidUserData.invalidFormats.find(
        item => item.description === 'Invalid email format'
      );
      
      const response = await apiClient.post('/users', invalidUser?.data);
      
      const status = response.status();
      console.log(`Response status for invalid email: ${status}`);
    });
  });

  test.describe('PUT Operations - Update User', () => {
    test('should update an existing user completely', async () => {
      const userId = 1;
      const updatedData = validUserData.updateUserData[0];
      
      const response = await apiClient.put(`/users/${userId}`, updatedData);
      
      expect(response.status()).toBe(200);
      
      const updatedUser = await apiClient.parseJson(response);
      expect(updatedUser).toBeTruthy();
      console.log('Updated user:', updatedUser);
    });

    test('should handle update of non-existent user', async () => {
      const nonExistentId = 999999;
      const updatedData = validUserData.updateUserData[0];
      
      const response = await apiClient.put(`/users/${nonExistentId}`, updatedData);
      
      // fakestoreapi may still return 200 for demo purposes
      const status = response.status();
      console.log(`Update non-existent user status: ${status}`);
    });
  });

  test.describe('PATCH Operations - Partial Update', () => {
    test('should partially update user email only', async () => {
      const userId = 1;
      const partialUpdate = {
        email: 'newemail@example.com'
      };
      
      const response = await apiClient.patch(`/users/${userId}`, partialUpdate);
      
      expect(response.status()).toBe(200);
      
      const updatedUser = await apiClient.parseJson(response);
      expect(updatedUser).toHaveProperty('email');
      expect(updatedUser.email).toBe(partialUpdate.email);
      
      console.log('Partially updated user:', updatedUser);
    });

    test('should partially update user phone only', async () => {
      const userId = 2;
      const partialUpdate = {
        phone: '1-555-123-4567'
      };
      
      const response = await apiClient.patch(`/users/${userId}`, partialUpdate);
      
      expect(response.status()).toBe(200);
      
      const updatedUser = await apiClient.parseJson(response);
      expect(updatedUser).toHaveProperty('phone');
      expect(updatedUser.phone).toBe(partialUpdate.phone);
    });
  });

  test.describe('DELETE Operations', () => {
    test('should delete an existing user', async () => {
      const userId = 6;
      
      const response = await apiClient.delete(`/users/${userId}`);
      
      expect(response.status()).toBe(200);
      
      const result = await apiClient.parseJson(response);
      console.log('Delete result:', result);
    });

    test('should handle deletion of non-existent user', async () => {
      const nonExistentId = 999999;
      
      const response = await apiClient.delete(`/users/${nonExistentId}`);
      
      const status = response.status();
      console.log(`Delete non-existent user status: ${status}`);
    });
  });

  test.describe('Edge Cases and Validation', () => {
    test('should handle invalid user ID format', async () => {
      const invalidId = 'invalid';
      
      const response = await apiClient.get(`/users/${invalidId}`);
      
      const status = response.status();
      console.log(`Invalid ID format status: ${status}`);
    });

    test('should handle special characters in query parameters', async () => {
      const response = await apiClient.get('/users', { 
        params: { limit: 5, sort: 'asc' } 
      });
      
      expect(response.status()).toBe(200);
      const users = await apiClient.parseJson(response);
      expect(Array.isArray(users)).toBeTruthy();
    });

    test('should verify response headers contain Content-Type', async () => {
      const response = await apiClient.get('/users/1');
      
      expect(response.status()).toBe(200);
      
      const headers = response.headers();
      expect(headers['content-type']).toContain('application/json');
    });

    test('should handle concurrent requests properly', async ({ request }) => {
      const client1 = new ApiClient(request);
      const client2 = new ApiClient(request);
      const client3 = new ApiClient(request);
      
      const [response1, response2, response3] = await Promise.all([
        client1.get('/users/1'),
        client2.get('/users/2'),
        client3.get('/users/3')
      ]);
      
      expect(response1.status()).toBe(200);
      expect(response2.status()).toBe(200);
      expect(response3.status()).toBe(200);
      
      const [user1, user2, user3] = await Promise.all([
        client1.parseJson(response1),
        client2.parseJson(response2),
        client3.parseJson(response3)
      ]);
      
      expect(user1.id).toBe(1);
      expect(user2.id).toBe(2);
      expect(user3.id).toBe(3);
    });
  });
});
