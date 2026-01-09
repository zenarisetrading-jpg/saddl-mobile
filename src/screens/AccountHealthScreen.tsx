/**
 * Account Health Screen
 * PRD Screen 2: Health Overview (Home tab)
 *
 * Features:
 * - Health Score (0-100, color-coded)
 * - Status label
 * - Week Summary (Spend, Sales, ROAS)
 * - Last Action Impact
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AccountTabsScreenProps } from '../navigation/types';
import { apiClient } from '../services/api';
import { HealthScore } from '../components/HealthScore';
import { MetricCard } from '../components/MetricCard';
import { ImpactIndicator } from '../components/ImpactIndicator';
import { Button } from '../components/Button';
import { colors, typography, spacing } from '../theme';
import type { AccountHealth, ErrorResponse } from '../types';

// ============================================================
// Types
// ============================================================

type Props = AccountTabsScreenProps<'Health'>;

// ============================================================
// Component
// ============================================================

export const AccountHealthScreen: React.FC<Props> = ({ route }) => {
  const { accountId } = route.params;

  const [healthData, setHealthData] = useState<AccountHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    loadHealthData();
  }, [accountId]);

  // Load health data from API
  const loadHealthData = async (isRefresh: boolean = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const data = await apiClient.getAccountHealth(accountId);
      setHealthData(data);
    } catch (err: any) {
      const errorResponse = err as ErrorResponse;
      setError(errorResponse.error || 'Cannot load account health');
      console.error('Load health error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Pull-to-refresh handler
  const onRefresh = () => {
    loadHealthData(true);
  };

  // Retry handler
  const onRetry = () => {
    loadHealthData();
  };

  // Format currency
  const formatCurrency = (value: number): string => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Format ROAS
  const formatROAS = (value: number): string => {
    return `${value.toFixed(2)}x`;
  };

  // ============================================================
  // Render Functions
  // ============================================================

  // Loading State
  if (isLoading && !isRefreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.accent.cyan} />
          <Text style={styles.loadingText}>Loading health data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error State
  if (error && !healthData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Cannot load health data</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <Button title="Retry" onPress={onRetry} style={styles.retryButton} />
        </View>
      </SafeAreaView>
    );
  }

  // Success State
  if (!healthData) {
    return null; // Should not happen, but TypeScript safety
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent.cyan}
            colors={[colors.accent.cyan]}
          />
        }
      >
        {/* Health Score */}
        <HealthScore
          score={healthData.health_score}
          status={healthData.health_status}
        />

        {/* Week Summary Title */}
        <Text style={styles.sectionTitle}>THIS WEEK SUMMARY</Text>

        {/* Metrics Row */}
        <View style={styles.metricsRow}>
          <MetricCard
            label="Spend"
            value={formatCurrency(healthData.week_summary.spend)}
            icon="💰"
          />
          <View style={styles.metricSpacer} />
          <MetricCard
            label="Sales"
            value={formatCurrency(healthData.week_summary.sales)}
            icon="📈"
          />
          <View style={styles.metricSpacer} />
          <MetricCard
            label="ROAS"
            value={formatROAS(healthData.week_summary.roas)}
            icon="🎯"
          />
        </View>

        {/* Last Action Impact */}
        <ImpactIndicator
          impact={healthData.last_action.impact}
          description={healthData.last_action.description}
        />

        {/* Last Updated */}
        <Text style={styles.lastUpdated}>
          Last updated: {new Date(healthData.last_updated).toLocaleString()}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary, // #151b26
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },

  // Section Title
  sectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.text.muted,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.wide,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },

  // Metrics
  metricsRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  metricSpacer: {
    width: spacing.sm,
  },

  // Last Updated
  lastUpdated: {
    fontSize: typography.fontSize.xs,
    color: colors.text.muted,
    textAlign: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },

  // Loading State
  loadingText: {
    marginTop: spacing.lg,
    fontSize: typography.fontSize.base,
    color: colors.text.muted,
    fontWeight: typography.fontWeight.medium,
  },

  // Error State
  errorIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  errorTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: typography.fontSize.base,
    color: colors.text.muted,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: typography.fontSize.lg,
  },
  retryButton: {
    minWidth: 120,
  },
});
