/**
 * Skeleton Card Component
 * Loading placeholder that mimics card structure
 * Provides better perceived performance
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors, borderRadius, spacing } from '../theme';

// ============================================================
// Types
// ============================================================

interface SkeletonCardProps {
  height?: number;
  variant?: 'default' | 'account' | 'insight';
}

// ============================================================
// Component
// ============================================================

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  height = 100,
  variant = 'default',
}) => {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Subtle pulsing animation
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [pulseAnim]);

  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.6],
  });

  return (
    <View style={[styles.card, { height }]}>
      {variant === 'account' && (
        <>
          <Animated.View style={[styles.line, styles.titleLine, { opacity }]} />
          <View style={styles.row}>
            <Animated.View style={[styles.badge, { opacity }]} />
            <Animated.View style={[styles.line, styles.smallLine, { opacity }]} />
          </View>
        </>
      )}

      {variant === 'insight' && (
        <>
          <Animated.View style={[styles.line, styles.titleLine, { opacity }]} />
          <Animated.View style={[styles.line, styles.mediumLine, { opacity }]} />
          <Animated.View style={[styles.line, styles.smallLine, { opacity }]} />
        </>
      )}

      {variant === 'default' && (
        <>
          <Animated.View style={[styles.line, styles.titleLine, { opacity }]} />
          <Animated.View style={[styles.line, styles.mediumLine, { opacity }]} />
        </>
      )}
    </View>
  );
};

// ============================================================
// Skeleton List Component
// ============================================================

interface SkeletonListProps {
  count?: number;
  variant?: 'default' | 'account' | 'insight';
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  count = 3,
  variant = 'default',
}) => {
  return (
    <View style={styles.listContainer}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} variant={variant} />
      ))}
    </View>
  );
};

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  line: {
    backgroundColor: colors.border.light,
    borderRadius: 4,
    marginBottom: spacing.sm,
  },
  titleLine: {
    height: 20,
    width: '70%',
  },
  mediumLine: {
    height: 14,
    width: '50%',
  },
  smallLine: {
    height: 12,
    width: '40%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    height: 20,
    width: 60,
    backgroundColor: colors.border.light,
    borderRadius: borderRadius.sm,
  },
  listContainer: {
    padding: spacing.lg,
  },
});
