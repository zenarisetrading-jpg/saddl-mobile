/**
 * Status Badge Component
 * Displays health status with color-coded badge
 * Matches PRD health status requirements
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';
import type { HealthStatus } from '../types';

// ============================================================
// Types
// ============================================================

interface StatusBadgeProps {
  status: HealthStatus;
  size?: 'small' | 'medium' | 'large';
}

// ============================================================
// Component
// ============================================================

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'medium' }) => {
  const config = getStatusConfig(status);

  return (
    <View style={[styles.badge, { backgroundColor: config.bgColor }, getSizeStyles(size)]}>
      <Text style={[styles.text, { color: config.textColor }, getSizeTextStyles(size)]}>
        {status}
      </Text>
    </View>
  );
};

// ============================================================
// Helpers
// ============================================================

function getStatusConfig(status: HealthStatus) {
  switch (status) {
    case 'Stable':
      return {
        bgColor: 'rgba(16, 185, 129, 0.15)', // Green with transparency
        textColor: colors.health.stable, // #10B981
      };
    case 'Watch':
      return {
        bgColor: 'rgba(245, 158, 11, 0.15)', // Yellow/Orange with transparency
        textColor: colors.health.watch, // #f59e0b
      };
    case 'At Risk':
      return {
        bgColor: 'rgba(239, 68, 68, 0.15)', // Red with transparency
        textColor: colors.health.atRisk, // #ef4444
      };
    default:
      return {
        bgColor: 'rgba(143, 140, 163, 0.15)', // Gray with transparency
        textColor: colors.text.muted,
      };
  }
}

function getSizeStyles(size: 'small' | 'medium' | 'large') {
  switch (size) {
    case 'small':
      return {
        paddingVertical: 2,
        paddingHorizontal: 8,
      };
    case 'large':
      return {
        paddingVertical: 8,
        paddingHorizontal: 16,
      };
    case 'medium':
    default:
      return {
        paddingVertical: 4,
        paddingHorizontal: 12,
      };
  }
}

function getSizeTextStyles(size: 'small' | 'medium' | 'large') {
  switch (size) {
    case 'small':
      return { fontSize: 10 };
    case 'large':
      return { fontSize: 14 };
    case 'medium':
    default:
      return { fontSize: 11 };
  }
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  badge: {
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.tight,
  },
});
