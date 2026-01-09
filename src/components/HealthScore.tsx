/**
 * Health Score Component
 * Displays account health score (0-100) with color coding
 * PRD: Health score with status label
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';
import type { HealthStatus } from '../types';

// ============================================================
// Types
// ============================================================

interface HealthScoreProps {
  score: number; // 0-100
  status: HealthStatus;
}

// ============================================================
// Component
// ============================================================

export const HealthScore: React.FC<HealthScoreProps> = React.memo(({ score, status }) => {
  const scoreColor = getScoreColor(score);

  return (
    <View style={styles.container}>
      <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
        <Text style={[styles.scoreValue, { color: scoreColor }]}>
          {Math.round(score)}
        </Text>
        <Text style={styles.scoreLabel}>HEALTH</Text>
      </View>
      <Text style={[styles.statusLabel, { color: scoreColor }]}>
        {status}
      </Text>
    </View>
  );
});

// ============================================================
// Helpers
// ============================================================

function getScoreColor(score: number): string {
  if (score >= 70) {
    return colors.health.stable; // Green #10B981
  } else if (score >= 40) {
    return colors.health.watch; // Yellow #f59e0b
  } else {
    return colors.health.atRisk; // Red #ef4444
  }
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 39, 54, 0.5)', // Semi-transparent navy
    marginBottom: spacing.md,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: typography.fontWeight.extrabold,
    lineHeight: 52,
  },
  scoreLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.muted,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.wide,
    marginTop: spacing.xs,
  },
  statusLabel: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.tight,
  },
});
