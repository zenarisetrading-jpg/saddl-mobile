/**
 * Metric Card Component
 * Displays a single metric (Spend, Sales, ROAS)
 * Matches desktop metric card styling from ui/components.py
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';

// ============================================================
// Types
// ============================================================

interface MetricCardProps {
  label: string;
  value: string;
  icon?: string; // Emoji icon
}

// ============================================================
// Component
// ============================================================

export const MetricCard: React.FC<MetricCardProps> = React.memo(({ label, value, icon }) => {
  return (
    <View style={styles.card}>
      <View style={styles.labelRow}>
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
});

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.background.cardPremium, // rgba(15, 23, 42, 0.6)
    borderWidth: 1,
    borderColor: colors.border.lighter, // rgba(255, 255, 255, 0.05)
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  icon: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.label, // #94a3b8
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.normal,
  },
  value: {
    fontSize: typography.fontSize.xxl, // 28px (mobile optimized)
    fontWeight: typography.fontWeight.extrabold,
    color: colors.text.primary,
    lineHeight: 32,
  },
});
