/**
 * Mock Data for Development
 * Use this while backend API is being implemented
 *
 * To enable mock mode:
 * 1. Set USE_MOCK_DATA = true in api.ts
 * 2. Mock responses will be returned instead of real API calls
 */

import type {
  LoginResponse,
  AccountsResponse,
  AccountHealth,
  InsightsResponse,
  ImpactResponse,
} from '../types';

// ============================================================
// Mock Data
// ============================================================

export const mockLoginResponse: LoginResponse = {
  token: 'mock_jwt_token_12345',
  expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  user: {
    id: 'user-001',
    email: 'demo@saddle.app',
    organization_id: 'org-demo',
    role: 'OPERATOR',
  },
};

export const mockAccountsResponse: AccountsResponse = {
  accounts: [
    {
      id: 'acc-001',
      name: 'Brand Store USA',
      health_status: 'Stable',
      last_updated: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago
    },
    {
      id: 'acc-002',
      name: 'Brand Store EU',
      health_status: 'Watch',
      last_updated: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    },
    {
      id: 'acc-003',
      name: 'Premium Collection',
      health_status: 'At Risk',
      last_updated: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    },
  ],
};

export const mockAccountHealth: AccountHealth = {
  health_score: 78,
  health_status: 'Stable',
  week_summary: {
    spend: 12450.0,
    sales: 31200.0,
    roas: 2.51,
  },
  last_action: {
    impact: 'positive',
    description: 'Bid increases improved ROAS by 0.3x',
  },
  last_updated: new Date().toISOString(),
};

export const mockInsightsResponse: InsightsResponse = {
  insights: [
    {
      type: 'positive',
      headline: 'Top campaigns performing above target',
      metric: '5 campaigns at 3.2x ROAS',
      explanation: 'These campaigns are driving profitable growth and should be scaled.',
    },
    {
      type: 'positive',
      headline: 'Search term harvest opportunities',
      metric: '12 new terms ready',
      explanation: 'High-converting search terms can be added as exact keywords.',
    },
    {
      type: 'watchout',
      headline: 'Budget pacing behind target',
      metric: '65% of monthly budget spent',
      explanation: 'Campaign spend is lagging - may miss monthly revenue goals.',
    },
  ],
  last_updated: new Date().toISOString(),
};

export const mockImpactResponse: ImpactResponse = {
  actions: [
    {
      action: 'Increased bids on 15 high-ROAS keywords',
      date: '2 days ago',
      impact_summary: 'Estimated +$450 revenue, ROAS improved from 2.1x to 2.4x',
      confidence: 'High',
    },
    {
      action: 'Added 8 negative keywords to Campaign Alpha',
      date: '5 days ago',
      impact_summary: 'Reduced wasted spend by $120, improved CTR by 0.3%',
      confidence: 'Medium',
    },
    {
      action: 'Harvested 6 search terms as exact match',
      date: '1 week ago',
      impact_summary: 'New keywords generated $220 in sales at 3.1x ROAS',
      confidence: 'High',
    },
  ],
  last_updated: new Date().toISOString(),
};

// ============================================================
// Mock Delay Helper
// ============================================================

export const mockDelay = (ms: number = 1000): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
