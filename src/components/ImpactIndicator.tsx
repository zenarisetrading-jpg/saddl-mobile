/**
 * Impact Indicator Component
 * Displays last action impact with arrow and description
 * PRD: Shows ↑ green, ↓ red, — gray
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';
import type { ImpactIndicator as ImpactType } from '../types';

// ============================================================
// Types
// ============================================================

interface ImpactIndicatorProps {
  impact: ImpactType;
  description: string;
}

// ============================================================
// Component
// ============================================================

export const ImpactIndicator: React.FC<ImpactIndicatorProps> = ({
  impact,
  description,
}) => {
  const config = getImpactConfig(impact);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>LAST ACTION IMPACT</Text>
      </View>
      <View style={styles.content}>
        <View style={[styles.iconCircle, { backgroundColor: config.bgColor }]}>
          <Text style={[styles.arrow, { color: config.color }]}>
            {config.arrow}
          </Text>
        </View>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
};

// ============================================================
// Helpers
// ============================================================

function getImpactConfig(impact: ImpactType) {
  switch (impact) {
    case 'positive':
      return {
        arrow: '↑',
        color: colors.impact.positive, // #10B981
        bgColor: 'rgba(16, 185, 129, 0.15)',
      };
    case 'negative':
      return {
        arrow: '↓',
        color: colors.impact.negative, // #ef4444
        bgColor: 'rgba(239, 68, 68, 0.15)',
      };
    case 'neutral':
    default:
      return {
        arrow: '—',
        color: colors.impact.neutral, // #94a3b8
        bgColor: 'rgba(148, 163, 184, 0.15)',
      };
  }
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.secondary, // #1e2736
    borderWidth: 1,
    borderColor: colors.border.default, // #2d3a4f
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginVertical: spacing.lg,
  },
  header: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.label,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.wide,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  arrow: {
    fontSize: 24,
    fontWeight: typography.fontWeight.extrabold,
  },
  description: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: typography.fontSize.lg,
  },
});
