/**
 * Insight Card Component
 * Displays a single insight with color-coded border
 * PRD: Plain-English insight with headline, metric, and explanation
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';
import type { Insight } from '../types';

// ============================================================
// Types
// ============================================================

interface InsightCardProps {
  insight: Insight;
}

// ============================================================
// Component
// ============================================================

export const InsightCard: React.FC<InsightCardProps> = React.memo(({ insight }) => {
  const borderColor = getBorderColor(insight.type);

  return (
    <View style={[styles.card, { borderLeftColor: borderColor }]}>
      {/* Headline */}
      <Text style={styles.headline} numberOfLines={2}>
        {insight.headline}
      </Text>

      {/* Metric Reference */}
      <Text style={styles.metric} numberOfLines={1}>
        {insight.metric}
      </Text>

      {/* Explanation */}
      <Text style={styles.explanation} numberOfLines={3}>
        {insight.explanation}
      </Text>
    </View>
  );
});

// ============================================================
// Helpers
// ============================================================

function getBorderColor(type: 'positive' | 'watchout'): string {
  switch (type) {
    case 'positive':
      return colors.status.success; // Green #10B981
    case 'watchout':
      return colors.status.warning; // Yellow/Orange #f59e0b
    default:
      return colors.border.light;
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
    borderLeftWidth: 4, // Thicker left border for color accent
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
  headline: {
    fontSize: typography.fontSize.lg, // 20px
    fontWeight: typography.fontWeight.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    lineHeight: typography.fontSize.xl,
  },
  metric: {
    fontSize: typography.fontSize.sm, // 12px
    fontWeight: typography.fontWeight.semibold,
    color: colors.accent.cyan, // #22d3ee
    marginBottom: spacing.sm,
  },
  explanation: {
    fontSize: typography.fontSize.sm, // 12px
    color: colors.text.muted, // #8F8CA3
    lineHeight: typography.fontSize.md,
  },
});
