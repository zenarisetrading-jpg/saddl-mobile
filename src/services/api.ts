/**
 * API Client Service
 * Handles all HTTP communication with the Python backend
 *
 * IMPORTANT: This is a THIN PRESENTATION LAYER
 * NO optimization logic, NO data processing, NO algorithm recreation
 * Pure API calls and response handling only
 * 
 * CONNECTED TO REAL BACKEND - mobile_api.py
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  LoginRequest,
  LoginResponse,
  AccountsResponse,
  AccountHealth,
  InsightsResponse,
  ImpactResponse,
  ErrorResponse,
} from '../types';

// ============================================================
// Configuration
// ============================================================

// IMPORTANT: Update these URLs for your environment
const API_BASE_URL = __DEV__
  ? 'http://localhost:8000/api'  // Development - Local backend
  : 'https://api.saddle.app/api'; // Production - Update when deployed

const API_TIMEOUT = 15000; // 15 seconds
const MAX_RETRIES = 2;
const RETRY_DELAY = 2000; // 2 seconds

const TOKEN_STORAGE_KEY = '@saddle_auth_token';

// ============================================================
// API Client Class
// ============================================================

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      async (config) => {
        const token = await this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid - clear token and force re-login
          await this.clearToken();
          // The app should catch this and redirect to login
        }
        return Promise.reject(error);
      }
    );
  }

  // ============================================================
  // Token Management
  // ============================================================

  async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
  }

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  }

  async clearToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  // ============================================================
  // Retry Logic
  // ============================================================

  private async retryRequest<T>(
    requestFn: () => Promise<T>,
    retries: number = MAX_RETRIES
  ): Promise<T> {
    try {
      return await requestFn();
    } catch (error) {
      if (retries > 0 && this.isRetryableError(error)) {
        await this.delay(RETRY_DELAY);
        return this.retryRequest(requestFn, retries - 1);
      }
      throw error;
    }
  }

  private isRetryableError(error: any): boolean {
    // Retry on network errors or 5xx server errors
    if (!error.response) return true; // Network error
    const status = error.response.status;
    return status >= 500 && status < 600;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ============================================================
  // Error Handling
  // ============================================================

  private handleError(error: any): ErrorResponse {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        return { error: 'Request timeout. Please try again.' };
      }
      if (!error.response) {
        return { error: 'Network error. Please check your connection.' };
      }
      const data = error.response.data as ErrorResponse;
      return data || { error: 'An unexpected error occurred.' };
    }
    return { error: 'An unexpected error occurred.' };
  }

  // ============================================================
  // API Methods - REAL BACKEND CALLS
  // ============================================================

  /**
   * POST /api/auth/login
   * Authenticate user and receive JWT token
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await this.retryRequest(() =>
        this.client.post<LoginResponse>('/auth/login', credentials)
      );
      const { token } = response.data;
      await this.saveToken(token);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * POST /api/auth/logout
   * Clear authentication token
   */
  async logout(): Promise<void> {
    await this.clearToken();
  }

  /**
   * GET /api/accounts
   * Fetch all accounts for the authenticated user
   */
  async getAccounts(): Promise<AccountsResponse> {
    try {
      const response = await this.retryRequest(() =>
        this.client.get<AccountsResponse>('/accounts')
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * GET /api/accounts/:id/health
   * Fetch health overview for a specific account
   */
  async getAccountHealth(accountId: string): Promise<AccountHealth> {
    try {
      const response = await this.retryRequest(() =>
        this.client.get<AccountHealth>(`/accounts/${accountId}/health`)
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * GET /api/accounts/:id/insights
   * Fetch key insights for a specific account
   */
  async getAccountInsights(accountId: string): Promise<InsightsResponse> {
    try {
      const response = await this.retryRequest(() =>
        this.client.get<InsightsResponse>(`/accounts/${accountId}/insights`)
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * GET /api/accounts/:id/impact
   * Fetch recent impact actions for a specific account
   */
  async getAccountImpact(accountId: string): Promise<ImpactResponse> {
    try {
      const response = await this.retryRequest(() =>
        this.client.get<ImpactResponse>(`/accounts/${accountId}/impact`)
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

// ============================================================
// Singleton Instance Export
// ============================================================

export const apiClient = new ApiClient();
