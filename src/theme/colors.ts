/**
 * Color Palette
 * Extracted from desktop ui/theme.py and ui/styles.py
 *
 * Saddle AdPulse Brand Colors
 */

export const colors = {
  // Primary Brand Colors (Wine/Purple)
  wine: {
    primary: '#5B556F',
    secondary: '#464156',
    light: '#8F8CA3',
  },

  // Accent Colors
  accent: {
    cyan: '#22d3ee',
    cyanDark: '#06b6d4',
  },

  // Status Colors
  status: {
    success: '#10B981',
    successDark: '#059669',
    error: '#ef4444',
    warning: '#f59e0b',
  },

  // Background Colors (Dark Mode - Primary)
  background: {
    primary: '#151b26',      // Deep navy
    secondary: '#1e2736',    // Lighter navy
    card: '#1e2736',         // Card background
    cardPremium: 'rgba(15, 23, 42, 0.6)', // Premium card with transparency
  },

  // Text Colors
  text: {
    primary: '#F5F5F7',      // Light silver
    secondary: '#e2e8f0',    // Slightly dimmer
    muted: '#8F8CA3',        // Muted gray
    label: '#94a3b8',        // Label text
  },

  // Border Colors
  border: {
    default: '#2d3a4f',
    light: 'rgba(143, 140, 163, 0.2)',
    lighter: 'rgba(255, 255, 255, 0.05)',
  },

  // Health Status Badge Colors
  health: {
    stable: '#10B981',       // Green
    watch: '#f59e0b',        // Yellow/Orange
    atRisk: '#ef4444',       // Red
  },

  // Impact Indicators
  impact: {
    positive: '#10B981',     // Green (up arrow)
    negative: '#ef4444',     // Red (down arrow)
    neutral: '#94a3b8',      // Gray (dash)
  },
} as const;

export type Colors = typeof colors;
