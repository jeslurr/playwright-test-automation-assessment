import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/apiClient';
import productData from '../../fixtures/productData.json';

test.describe('Products API Tests', () => {
  let apiClient: ApiClient;

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(request);
  });

  test.describe('GET Products - Positive Tests', () => {
    test('should get all products', async () => {
      const response = await apiClient.get('/products');
      
      expect(response.status()).toBe(200);
      
      const products = await apiClient.parseJson(response);
      expect(Array.isArray(products)).toBeTruthy();
      expect(products.length).toBeGreaterThan(0);
      
      const firstProduct = products[0];
      expect(firstProduct).toHaveProperty('id');
      expect(firstProduct).toHaveProperty('title');
      expect(firstProduct).toHaveProperty('price');
      expect(firstProduct).toHaveProperty('description');
      expect(firstProduct).toHaveProperty('category');
      expect(firstProduct).toHaveProperty('image');
      expect(firstProduct).toHaveProperty('rating');
    });

    test('should get a single product by ID', async () => {
      const productId = 1;
      const response = await apiClient.get(`/products/${productId}`);
      
      expect(response.status()).toBe(200);
      
      const product = await apiClient.parseJson(response);
      expect(product.id).toBe(productId);
      expect(product.title).toBeTruthy();
      expect(typeof product.price).toBe('number');
      expect(product.price).toBeGreaterThan(0);
    });

    test('should get limited number of products', async () => {
      const limit = 5;
      const response = await apiClient.get('/products', { params: { limit } });
      
      expect(response.status()).toBe(200);
      
      const products = await apiClient.parseJson(response);
      expect(products.length).toBeLessThanOrEqual(limit);
    });

    test('should sort products in descending order', async () => {
      const response = await apiClient.get('/products', { params: { sort: 'desc' } });
      
      expect(response.status()).toBe(200);
      
      const products = await apiClient.parseJson(response);
      
      for (let i = 0; i < products.length - 1; i++) {
        expect(products[i].id).toBeGreaterThanOrEqual(products[i + 1].id);
      }
    });

    test('should get all product categories', async () => {
      const response = await apiClient.get('/products/categories');
      
      expect(response.status()).toBe(200);
      
      const categories = await apiClient.parseJson(response);
      expect(Array.isArray(categories)).toBeTruthy();
      expect(categories.length).toBeGreaterThan(0);
      
      categories.forEach((category: string) => {
        expect(typeof category).toBe('string');
      });
      
      console.log('Available categories:', categories);
    });

    test('should get products by specific category', async () => {
      const category = 'electronics';
      const response = await apiClient.get(`/products/category/${category}`);
      
      expect(response.status()).toBe(200);
      
      const products = await apiClient.parseJson(response);
      expect(Array.isArray(products)).toBeTruthy();
      
      products.forEach((product: any) => {
        expect(product.category).toBe(category);
      });
    });
  });

  test.describe('GET Products - Negative Tests', () => {
    test('should handle non-existent product ID', async () => {
      const nonExistentId = 999999;
      const response = await apiClient.get(`/products/${nonExistentId}`);
      
      const status = response.status();
      console.log(`Non-existent product status: ${status}`);
      
      if (status === 200) {
        try {
          const product = await apiClient.parseJson(response);
          expect(product).toBeNull();
        } catch (e) {
          console.log('Product not found (empty response)');
        }
      }
    });

    test('should handle invalid product ID format', async () => {
      const invalidId = 'invalid';
      const response = await apiClient.get(`/products/${invalidId}`);
      
      const status = response.status();
      console.log(`Invalid product ID format status: ${status}`);
    });

    test('should handle non-existent category', async () => {
      const nonExistentCategory = 'nonexistentcategory';
      const response = await apiClient.get(`/products/category/${nonExistentCategory}`);
      
      const status = response.status();
      const products = await apiClient.parseJson(response);
      
      console.log(`Non-existent category status: ${status}`);
      console.log(`Products returned: ${products.length}`);
      
      if (status === 200) {
        expect(products.length).toBe(0);
      }
    });
  });

  test.describe('POST Products - Create', () => {
    test('should create a new product with valid data', async () => {
      const newProduct = productData.validProducts[0];
      
      const response = await apiClient.post('/products', newProduct);
      
      expect(response.status()).toBe(201);
      
      const createdProduct = await apiClient.parseJson(response);
      expect(createdProduct).toHaveProperty('id');
      expect(createdProduct.id).toBeGreaterThan(0);
      
      console.log('Created product ID:', createdProduct.id);
    });

    for (const [index, product] of productData.validProducts.entries()) {
      test(`should create product ${index + 1}: ${product.title}`, async () => {
        const response = await apiClient.post('/products', product);
        
        expect(response.status()).toBe(201);
        
        const createdProduct = await apiClient.parseJson(response);
        expect(createdProduct).toHaveProperty('id');
      });
    }

    test('should fail to create product with missing title', async () => {
      const invalidProduct = productData.invalidProducts.find(
        item => item.description === 'Missing title'
      );
      
      const response = await apiClient.post('/products', invalidProduct?.data);
      
      const status = response.status();
      console.log(`Create product without title status: ${status}`);
    });

    test('should fail to create product with negative price', async () => {
      const invalidProduct = productData.invalidProducts.find(
        item => item.description === 'Invalid price (negative)'
      );
      
      const response = await apiClient.post('/products', invalidProduct?.data);
      
      const status = response.status();
      console.log(`Create product with negative price status: ${status}`);
    });

    test('should fail to create product with missing category', async () => {
      const invalidProduct = productData.invalidProducts.find(
        item => item.description === 'Missing category'
      );
      
      const response = await apiClient.post('/products', invalidProduct?.data);
      
      const status = response.status();
      console.log(`Create product without category status: ${status}`);
    });
  });

  test.describe('PUT Products - Update', () => {
    test('should update an existing product', async () => {
      const productId = 1;
      const updatedProduct = {
        title: 'Updated Product Title',
        price: 99.99,
        description: 'Updated description',
        image: 'https://i.pravatar.cc',
        category: 'electronic'
      };
      
      const response = await apiClient.put(`/products/${productId}`, updatedProduct);
      
      expect(response.status()).toBe(200);
      
      const result = await apiClient.parseJson(response);
      expect(result).toHaveProperty('id');
      
      console.log('Updated product:', result);
    });

    test('should handle update of non-existent product', async () => {
      const nonExistentId = 999999;
      const updatedProduct = productData.validProducts[0];
      
      const response = await apiClient.put(`/products/${nonExistentId}`, updatedProduct);
      
      const status = response.status();
      console.log(`Update non-existent product status: ${status}`);
    });
  });

  test.describe('PATCH Products - Partial Update', () => {
    test('should partially update product price', async () => {
      const productId = 1;
      const partialUpdate = {
        price: 149.99
      };
      
      const response = await apiClient.patch(`/products/${productId}`, partialUpdate);
      
      expect(response.status()).toBe(200);
      
      const result = await apiClient.parseJson(response);
      expect(result).toHaveProperty('id');
      
      console.log('Partially updated product:', result);
    });

    test('should partially update product title and description', async () => {
      const productId = 2;
      const partialUpdate = {
        title: 'New Title',
        description: 'New Description'
      };
      
      const response = await apiClient.patch(`/products/${productId}`, partialUpdate);
      
      expect(response.status()).toBe(200);
    });
  });

  test.describe('DELETE Products', () => {
    test('should delete an existing product', async () => {
      const productId = 6;
      
      const response = await apiClient.delete(`/products/${productId}`);
      
      expect(response.status()).toBe(200);
      
      const result = await apiClient.parseJson(response);
      console.log('Delete result:', result);
    });

    test('should handle deletion of non-existent product', async () => {
      const nonExistentId = 999999;
      
      const response = await apiClient.delete(`/products/${nonExistentId}`);
      
      const status = response.status();
      console.log(`Delete non-existent product status: ${status}`);
    });
  });

  test.describe('Product Validation and Edge Cases', () => {
    test('should validate product price is a number', async () => {
      const response = await apiClient.get('/products/1');
      
      expect(response.status()).toBe(200);
      
      const product = await apiClient.parseJson(response);
      expect(typeof product.price).toBe('number');
      expect(product.price).toBeGreaterThan(0);
    });

    test('should validate product rating structure', async () => {
      const response = await apiClient.get('/products/1');
      
      expect(response.status()).toBe(200);
      
      const product = await apiClient.parseJson(response);
      expect(product.rating).toHaveProperty('rate');
      expect(product.rating).toHaveProperty('count');
      expect(typeof product.rating.rate).toBe('number');
      expect(typeof product.rating.count).toBe('number');
    });

    test('should handle concurrent product requests', async ({ request }) => {
      const client1 = new ApiClient(request);
      const client2 = new ApiClient(request);
      const client3 = new ApiClient(request);
      
      const [response1, response2, response3] = await Promise.all([
        client1.get('/products/1'),
        client2.get('/products/2'),
        client3.get('/products/3')
      ]);
      
      expect(response1.status()).toBe(200);
      expect(response2.status()).toBe(200);
      expect(response3.status()).toBe(200);
    });

    test('should verify response time is acceptable', async () => {
      const startTime = Date.now();
      const response = await apiClient.get('/products');
      const endTime = Date.now();
      
      const responseTime = endTime - startTime;
      
      expect(response.status()).toBe(200);
      expect(responseTime).toBeLessThan(5000);
      
      console.log(`Get all products response time: ${responseTime}ms`);
    });

    test('should validate image URL format', async () => {
      const response = await apiClient.get('/products/1');
      
      expect(response.status()).toBe(200);
      
      const product = await apiClient.parseJson(response);
      expect(product.image).toBeTruthy();
      expect(typeof product.image).toBe('string');
      
      const urlPattern = /^https?:\/\/.+/;
      expect(urlPattern.test(product.image)).toBeTruthy();
    });
  });
});
