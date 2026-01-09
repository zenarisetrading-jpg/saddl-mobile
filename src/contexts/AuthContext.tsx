/**
 * Authentication Context
 * Manages app-wide authentication state
 *
 * IMPORTANT: This is presentation layer only
 * Auth logic lives in the backend (core/auth/service.py)
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import type { User, LoginRequest, ErrorResponse } from '../types';

// ============================================================
// Types
// ============================================================

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

// ============================================================
// Context
// ============================================================

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ============================================================
// Provider Component
// ============================================================

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true, // Start with loading to check stored token
  });
  const [error, setError] = useState<string | null>(null);

  // Check for stored token on mount
  useEffect(() => {
    checkStoredToken();
  }, []);

  const checkStoredToken = async () => {
    try {
      const token = await apiClient.getToken();
      if (token) {
        // Token exists - validate by fetching user accounts
        // If it fails with 401, the interceptor will clear the token
        // For now, we'll just mark as authenticated
        // In a real app, you'd want to validate the token with a /me endpoint
        setState({
          user: null, // We don't store full user object, will fetch on first API call
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (err) {
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  };

  const login = async (credentials: LoginRequest) => {
    try {
      setError(null);
      setState((prev) => ({ ...prev, isLoading: true }));

      const response = await apiClient.login(credentials);

      setState({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: any) {
      const errorResponse = err as ErrorResponse;
      setError(errorResponse.error || 'Login failed. Please try again.');

      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });

      throw err; // Re-throw to let the screen handle it
    }
  };

  const logout = async () => {
    try {
      await apiClient.logout();
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
      setError(null);
    } catch (err) {
      console.error('Logout error:', err);
      // Clear state anyway even if logout fails
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: AuthContextValue = {
    ...state,
    login,
    logout,
    error,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ============================================================
// Hook
// ============================================================

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
