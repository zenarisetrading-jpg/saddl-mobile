/**
 * Insights Screen
 * PRD Screen 3: Key Insights
 *
 * Features:
 * - Card-based list (max 3 insights: 2 positive + 1 watchout)
 * - Plain-English insights with headline, metric, explanation
 * - Color-coded left borders (green/yellow)
 * - Empty state: "No significant changes detected this week"
 * - Pull-to-refresh
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AccountTabsScreenProps } from '../navigation/types';
import { apiClient } from '../services/api';
import { InsightCard } from '../components/InsightCard';
import { Button } from '../components/Button';
import { colors, typography, spacing } from '../theme';
import type { Insight, ErrorResponse } from '../types';

// ============================================================
// Types
// ============================================================

type Props = AccountTabsScreenProps<'Insights'>;

// ============================================================
// Component
// ============================================================

export const InsightsScreen: React.FC<Props> = ({ route }) => {
  const { accountId } = route.params;

  const [insights, setInsights] = useState<Insight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    loadInsights();
  }, [accountId]);

  // Load insights from API
  const loadInsights = async (isRefresh: boolean = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const response = await apiClient.getAccountInsights(accountId);
      setInsights(response.insights);
    } catch (err: any) {
      const errorResponse = err as ErrorResponse;
      setError(errorResponse.error || 'Cannot load insights');
      console.error('Load insights error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Pull-to-refresh handler
  const onRefresh = useCallback(() => {
    loadInsights(true);
  }, [accountId]);

  // Retry handler
  const onRetry = () => {
    loadInsights();
  };

  // Render item callback (memoized for performance)
  const renderInsightCard = useCallback(({ item }: { item: Insight }) => (
    <InsightCard insight={item} />
  ), []);

  // ============================================================
  // Render Functions
  // ============================================================

  // Loading State
  if (isLoading && !isRefreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.accent.cyan} />
          <Text style={styles.loadingText}>Loading insights...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error State
  if (error && insights.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Cannot load insights</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <Button title="Retry" onPress={onRetry} style={styles.retryButton} />
        </View>
      </SafeAreaView>
    );
  }

  // Empty State
  if (insights.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.emptyIcon}>💡</Text>
          <Text style={styles.emptyTitle}>No significant changes detected</Text>
          <Text style={styles.emptyMessage}>
            Check back later for new insights about your account performance.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Success State - Insights List
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={insights}
        keyExtractor={(item, index) => `insight-${index}`}
        renderItem={renderInsightCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent.cyan}
            colors={[colors.accent.cyan]}
          />
        }
      />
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
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  listContent: {
    padding: spacing.lg,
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

  // Empty State
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: typography.fontSize.base,
    color: colors.text.muted,
    textAlign: 'center',
    lineHeight: typography.fontSize.lg,
    paddingHorizontal: spacing.lg,
  },
});
