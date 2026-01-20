import { APIRequestContext, APIResponse } from '@playwright/test';

export class ApiClient {
  private request: APIRequestContext;
  private authToken?: string;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  setAuthToken(token: string): void {
    this.authToken = token;
  }

  clearAuthToken(): void {
    this.authToken = undefined;
  }

  private getHeaders(additionalHeaders?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...additionalHeaders,
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    return headers;
  }

  async get(endpoint: string, options?: { headers?: Record<string, string>; params?: Record<string, any> }): Promise<APIResponse> {
    return await this.request.get(endpoint, {
      headers: this.getHeaders(options?.headers),
      params: options?.params,
    });
  }

  async post(endpoint: string, data?: any, options?: { headers?: Record<string, string> }): Promise<APIResponse> {
    return await this.request.post(endpoint, {
      headers: this.getHeaders(options?.headers),
      data: data,
    });
  }

  async put(endpoint: string, data?: any, options?: { headers?: Record<string, string> }): Promise<APIResponse> {
    return await this.request.put(endpoint, {
      headers: this.getHeaders(options?.headers),
      data: data,
    });
  }

  async patch(endpoint: string, data?: any, options?: { headers?: Record<string, string> }): Promise<APIResponse> {
    return await this.request.patch(endpoint, {
      headers: this.getHeaders(options?.headers),
      data: data,
    });
  }

  async delete(endpoint: string, options?: { headers?: Record<string, string> }): Promise<APIResponse> {
    return await this.request.delete(endpoint, {
      headers: this.getHeaders(options?.headers),
    });
  }

  async parseJson<T = any>(response: APIResponse): Promise<T> {
    return await response.json();
  }

  async getText(response: APIResponse): Promise<string> {
    return await response.text();
  }
}

export class AuthHelper {
  private apiClient: ApiClient;

  constructor(apiClient: ApiClient) {
    this.apiClient = apiClient;
  }

  async login(username: string, password: string): Promise<string> {
    const response = await this.apiClient.post('/auth/login', {
      username,
      password,
    });

    if (response.status() !== 200 && response.status() !== 201) {
      throw new Error(`Login failed with status ${response.status()}`);
    }

    const data = await this.apiClient.parseJson<{ token: string }>(response);
    const token = data.token;
    this.apiClient.setAuthToken(token);
    return token;
  }

  logout(): void {
    this.apiClient.clearAuthToken();
  }
}

export class ApiAssertions {
  static async assertStatusCode(response: APIResponse, expectedStatus: number): Promise<void> {
    const actualStatus = response.status();
    if (actualStatus !== expectedStatus) {
      const body = await response.text();
      throw new Error(
        `Expected status ${expectedStatus} but got ${actualStatus}. Response body: ${body}`
      );
    }
  }

  static assertHasFields(data: any, fields: string[]): void {
    const missingFields = fields.filter(field => !(field in data));
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
  }

  static assertFieldValue(data: any, field: string, expectedValue: any): void {
    if (data[field] !== expectedValue) {
      throw new Error(
        `Expected field '${field}' to be '${expectedValue}' but got '${data[field]}'`
      );
    }
  }

  static async assertValidJson(response: APIResponse): Promise<any> {
    try {
      return await response.json();
    } catch (error) {
      throw new Error(`Response is not valid JSON: ${error}`);
    }
  }
}
