/**
 * Impact Action Card Component
 * Displays a single optimization action with impact and confidence
 * PRD: Action taken, date, impact summary, confidence badge
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';
import type { ImpactAction } from '../types';

// ============================================================
// Types
// ============================================================

interface ImpactActionCardProps {
  action: ImpactAction;
}

// ============================================================
// Component
// ============================================================

export const ImpactActionCard: React.FC<ImpactActionCardProps> = React.memo(({ action }) => {
  const confidenceColor = getConfidenceColor(action.confidence);

  return (
    <View style={styles.card}>
      {/* Header: Action + Date */}
      <View style={styles.header}>
        <Text style={styles.action} numberOfLines={2}>
          {action.action}
        </Text>
        <Text style={styles.date}>{action.date}</Text>
      </View>

      {/* Impact Summary */}
      <Text style={styles.impact} numberOfLines={3}>
        {action.impact_summary}
      </Text>

      {/* Confidence Badge */}
      <View style={styles.footer}>
        <View style={[styles.confidenceBadge, { backgroundColor: confidenceColor }]}>
          <Text style={styles.confidenceText}>{action.confidence}</Text>
        </View>
      </View>
    </View>
  );
});

// ============================================================
// Helpers
// ============================================================

function getConfidenceColor(confidence: 'High' | 'Medium'): string {
  switch (confidence) {
    case 'High':
      return 'rgba(16, 185, 129, 0.15)'; // Green with transparency
    case 'Medium':
      return 'rgba(245, 158, 11, 0.15)'; // Yellow with transparency
    default:
      return 'rgba(148, 163, 184, 0.15)'; // Gray with transparency
  }
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.secondary, // #1e2736
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.default, // #2d3a4f
    padding: spacing.lg,
    marginBottom: spacing.md,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Elevation for Android
    elevation: 2,
  },
  header: {
    marginBottom: spacing.sm,
  },
  action: {
    fontSize: typography.fontSize.lg, // 20px
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    lineHeight: typography.fontSize.xl,
  },
  date: {
    fontSize: typography.fontSize.xs, // 11px
    color: colors.text.muted,
    fontWeight: typography.fontWeight.medium,
  },
  impact: {
    fontSize: typography.fontSize.sm, // 12px
    color: colors.text.secondary, // #e2e8f0
    lineHeight: typography.fontSize.md,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.xs,
  },
  confidenceBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: borderRadius.sm,
  },
  confidenceText: {
    fontSize: typography.fontSize.xs, // 11px
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.tight,
  },
});
