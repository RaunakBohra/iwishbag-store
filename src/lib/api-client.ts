import { logError } from './logger';
import { HTTP_STATUS, ERROR_MESSAGES } from './constants';
import { validateApiResponse, apiResponseSchema } from './api-schemas';
import type { z } from 'zod';

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
  timestamp: string;
}

export interface ApiError extends Error {
  status?: number;
  code?: string;
  details?: any;
}

// Enhanced fetch wrapper with error handling and logging
export class ApiClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseUrl = '', defaultHeaders: Record<string, string> = {}) {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...defaultHeaders,
    };
  }

  private async handleResponse<T>(response: Response, schema?: z.ZodSchema<T>): Promise<T> {
    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    
    let data: any;
    try {
      data = isJson ? await response.json() : await response.text();
    } catch (parseError) {
      logError('Failed to parse API response', {
        url: response.url,
        status: response.status,
        contentType,
      }, parseError as Error);
      
      throw this.createApiError(
        'Failed to parse server response',
        response.status,
        'PARSE_ERROR',
        { parseError: (parseError as Error).message }
      );
    }

    if (!response.ok) {
      const errorMessage = data?.error || data?.message || ERROR_MESSAGES.INTERNAL_ERROR;
      const errorDetails = data?.details || data?.errors || {};
      
      logError('API request failed', {
        url: response.url,
        status: response.status,
        method: 'GET', // This would be passed in from the actual method
        errorMessage,
        errorDetails,
      });

      throw this.createApiError(
        errorMessage,
        response.status,
        data?.code || 'API_ERROR',
        errorDetails
      );
    }

    // Validate response with schema if provided
    if (schema) {
      const validation = validateApiResponse(schema, data);
      if (!validation.success) {
        logError('API response validation failed', {
          url: response.url,
          validationErrors: validation.error.issues,
        });
        
        throw this.createApiError(
          'Invalid response format from server',
          response.status,
          'VALIDATION_ERROR',
          validation.error.issues
        );
      }
      return validation.data;
    }

    return data;
  }

  private createApiError(
    message: string, 
    status?: number, 
    code?: string, 
    details?: any
  ): ApiError {
    const error = new Error(message) as ApiError;
    error.status = status;
    error.code = code;
    error.details = details;
    error.name = 'ApiError';
    return error;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    schema?: z.ZodSchema<T>
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      return await this.handleResponse<T>(response, schema);
    } catch (error) {
      if (error instanceof Error && error.name === 'ApiError') {
        throw error; // Re-throw API errors
      }

      // Network or other fetch errors
      logError('Network request failed', {
        url,
        method: options.method || 'GET',
      }, error as Error);

      throw this.createApiError(
        'Network request failed. Please check your connection.',
        undefined,
        'NETWORK_ERROR',
        { originalError: (error as Error).message }
      );
    }
  }

  // HTTP Methods with optional schema validation
  async get<T>(
    endpoint: string, 
    params?: Record<string, string>, 
    schema?: z.ZodSchema<T>
  ): Promise<T> {
    const url = params 
      ? `${endpoint}?${new URLSearchParams(params).toString()}`
      : endpoint;
    
    return this.request<T>(url, { method: 'GET' }, schema);
  }

  async post<T>(
    endpoint: string, 
    data?: any, 
    options?: RequestInit,
    schema?: z.ZodSchema<T>
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    }, schema);
  }

  async put<T>(
    endpoint: string, 
    data?: any, 
    options?: RequestInit
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
  }

  async patch<T>(
    endpoint: string, 
    data?: any, 
    options?: RequestInit
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
  }

  async delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      ...options,
    });
  }
}

// Default API client instance
export const apiClient = new ApiClient();

// Helper function to check if error is an ApiError
export const isApiError = (error: unknown): error is ApiError => {
  return error instanceof Error && error.name === 'ApiError';
};

// Helper function to get user-friendly error message
export const getErrorMessage = (error: unknown): string => {
  if (isApiError(error)) {
    return error.message;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return ERROR_MESSAGES.INTERNAL_ERROR;
};

// Helper function to get error status code
export const getErrorStatus = (error: unknown): number | undefined => {
  if (isApiError(error)) {
    return error.status;
  }
  return undefined;
};

// Retry configuration for different error types
export const shouldRetry = (error: unknown, attemptCount: number): boolean => {
  const maxRetries = 3;
  
  if (attemptCount >= maxRetries) {
    return false;
  }

  if (isApiError(error)) {
    const status = error.status;
    
    // Don't retry client errors (4xx), except for specific cases
    if (status && status >= 400 && status < 500) {
      return status === HTTP_STATUS.TOO_MANY_REQUESTS; // Retry rate limits
    }
    
    // Retry server errors (5xx) and network errors
    return !status || status >= 500;
  }
  
  // Retry network errors
  return true;
};

// Exponential backoff delay calculation
export const getRetryDelay = (attemptCount: number): number => {
  const baseDelay = 1000; // 1 second
  const maxDelay = 30000; // 30 seconds
  const delay = Math.min(baseDelay * Math.pow(2, attemptCount), maxDelay);
  
  // Add jitter to prevent thundering herd
  const jitter = Math.random() * 0.1 * delay;
  return delay + jitter;
};