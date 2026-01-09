/**
 * API Type Definitions
 * Based on backend exploration and PRD requirements
 */

// ============================================================
// Authentication Types
// ============================================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expires_at: string; // ISO8601 timestamp
  user: User;
}

export interface User {
  id: string;
  email: string;
  organization_id: string;
  role: 'VIEWER' | 'OPERATOR' | 'ADMIN' | 'OWNER';
}

// ============================================================
// Account Types
// ============================================================

export type HealthStatus = 'Stable' | 'Watch' | 'At Risk';

export interface Account {
  id: string;
  name: string;
  health_status: HealthStatus;
  last_updated: string; // ISO8601 timestamp
}

export interface AccountsResponse {
  accounts: Account[];
}

// ============================================================
// Account Health Types
// ============================================================

export type ImpactIndicator = 'positive' | 'negative' | 'neutral';

export interface WeekSummary {
  spend: number;
  sales: number;
  roas: number;
}

export interface LastAction {
  impact: ImpactIndicator;
  description: string;
}

export interface AccountHealth {
  health_score: number; // 0-100
  health_status: HealthStatus;
  week_summary: WeekSummary;
  last_action: LastAction;
  last_updated: string; // ISO8601
}

// ============================================================
// Insights Types
// ============================================================

export type InsightType = 'positive' | 'watchout';

export interface Insight {
  type: InsightType;
  headline: string;      // Max 60 chars
  metric: string;        // Max 40 chars
  explanation: string;   // Max 80 chars - "Why this matters"
}

export interface InsightsResponse {
  insights: Insight[];   // Max 3 items (2 positive + 1 watchout)
  last_updated: string;  // ISO8601
}

// ============================================================
// Impact Types
// ============================================================

export type ConfidenceLevel = 'High' | 'Medium';

export interface ImpactAction {
  action: string;             // Max 60 chars - Action taken
  date: string;               // ISO8601 or relative ("2 days ago")
  impact_summary: string;     // Max 80 chars
  confidence: ConfidenceLevel;
}

export interface ImpactResponse {
  actions: ImpactAction[];    // Max 10 items, last 14 days only
  last_updated: string;       // ISO8601
}

// ============================================================
// Error Response
// ============================================================

export interface ErrorResponse {
  error: string;
  message?: string;
}
