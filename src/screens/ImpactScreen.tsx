/**
 * Impact Screen
 * PRD Screen 4: Recent Impact
 *
 * Features:
 * - Chronological list (newest first)
 * - Last 14 days, max 10 actions
 * - Action taken, date, impact summary, confidence badge
 * - Empty state: "No optimization actions in the last 14 days"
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
import { ImpactActionCard } from '../components/ImpactActionCard';
import { Button } from '../components/Button';
import { colors, typography, spacing } from '../theme';
import type { ImpactAction, ErrorResponse } from '../types';

// ============================================================
// Types
// ============================================================

type Props = AccountTabsScreenProps<'Impact'>;

// ============================================================
// Component
// ============================================================

export const ImpactScreen: React.FC<Props> = ({ route }) => {
  const { accountId } = route.params;

  const [actions, setActions] = useState<ImpactAction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    loadImpact();
  }, [accountId]);

  // Load impact actions from API
  const loadImpact = async (isRefresh: boolean = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const response = await apiClient.getAccountImpact(accountId);
      setActions(response.actions);
    } catch (err: any) {
      const errorResponse = err as ErrorResponse;
      setError(errorResponse.error || 'Cannot load impact data');
      console.error('Load impact error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Pull-to-refresh handler
  const onRefresh = useCallback(() => {
    loadImpact(true);
  }, [accountId]);

  // Retry handler
  const onRetry = () => {
    loadImpact();
  };

  // Render item callback (memoized for performance)
  const renderActionCard = useCallback(({ item }: { item: ImpactAction }) => (
    <ImpactActionCard action={item} />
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
          <Text style={styles.loadingText}>Loading impact data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error State
  if (error && actions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Cannot load impact data</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <Button title="Retry" onPress={onRetry} style={styles.retryButton} />
        </View>
      </SafeAreaView>
    );
  }

  // Empty State
  if (actions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyTitle}>No recent actions</Text>
          <Text style={styles.emptyMessage}>
            No optimization actions in the last 14 days. Check back soon for updates.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Success State - Impact List
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={actions}
        keyExtractor={(item, index) => `action-${index}`}
        renderItem={renderActionCard}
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
