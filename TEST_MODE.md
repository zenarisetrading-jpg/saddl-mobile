# Enable Test Mode (Mock Data)

Since the backend API isn't implemented yet, you can enable mock mode to test the full authentication flow.

## Quick Setup

### Option 1: Temporary Mock Mode (Recommended for Testing)

Edit `src/services/api.ts` and modify the `login` method:

**Find this (around line 149):**
```typescript
async login(credentials: LoginRequest): Promise<LoginResponse> {
  try {
    const response = await this.retryRequest(() =>
      this.client.post<LoginResponse>('/auth/login', credentials)
    );
```

**Replace with:**
```typescript
async login(credentials: LoginRequest): Promise<LoginResponse> {
  // MOCK MODE: Comment out to use real API
  const { mockLoginResponse } = await import('./mockData');
  await this.saveToken(mockLoginResponse.token);
  return mockLoginResponse;
  // End MOCK MODE

  try {
    const response = await this.retryRequest(() =>
      this.client.post<LoginResponse>('/auth/login', credentials)
    );
```

### Option 2: Create Mock API Service

Create `src/services/mockApi.ts`:

```typescript
import {
  mockLoginResponse,
  mockAccountsResponse,
  mockAccountHealth,
  mockInsightsResponse,
  mockImpactResponse,
  mockDelay,
} from './mockData';
import type {
  LoginRequest,
  LoginResponse,
  AccountsResponse,
  AccountHealth,
  InsightsResponse,
  ImpactResponse,
} from '../types';

class MockApiClient {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    await mockDelay(1000); // Simulate network delay

    // Simple validation
    if (credentials.email && credentials.password.length >= 8) {
      return mockLoginResponse;
    }
    throw { error: 'Invalid credentials' };
  }

  async getAccounts(): Promise<AccountsResponse> {
    await mockDelay(800);
    return mockAccountsResponse;
  }

  async getAccountHealth(accountId: string): Promise<AccountHealth> {
    await mockDelay(800);
    return mockAccountHealth;
  }

  async getAccountInsights(accountId: string): Promise<InsightsResponse> {
    await mockDelay(600);
    return mockInsightsResponse;
  }

  async getAccountImpact(accountId: string): Promise<ImpactResponse> {
    await mockDelay(600);
    return mockImpactResponse;
  }

  async logout(): Promise<void> {
    await mockDelay(200);
  }

  async saveToken(token: string): Promise<void> {
    // Mock save
  }

  async getToken(): Promise<string | null> {
    return null;
  }

  async clearToken(): Promise<void> {
    // Mock clear
  }
}

export const mockApiClient = new MockApiClient();
```

Then in `src/contexts/AuthContext.tsx`, import and use `mockApiClient` instead of `apiClient`.

## Test Credentials

With mock mode enabled, any valid email/password will work:

```
Email: demo@saddle.app
Password: TestPass123!

OR

Email: anything@example.com
Password: password123
```

Requirements:
- Email must contain `@` and `.`
- Password must be 8+ characters

## Disable Mock Mode

Remove the mock code blocks and the app will attempt real API calls.

## Current Test Flow

1. **Launch app** → Shows Login screen
2. **Enter credentials** → Any valid format
3. **Tap LOGIN** → 1-second simulated delay
4. **Navigate to Accounts** → Shows placeholder "Phase 3 - Coming Soon"

## What You Can Test

✅ **Working Now:**
- Login screen UI and validation
- Form error handling
- Loading states
- Navigation to main app
- Token persistence (mock)

⏳ **Coming in Phase 3:**
- Account list with real data
- Health status badges
- Navigate to account details

⏳ **Coming in Phase 4-5:**
- Account health overview
- Key insights display
- Recent impact actions

---

**Recommendation:** Enable Option 1 (inline mock) for quick testing, then disable when backend is ready.
