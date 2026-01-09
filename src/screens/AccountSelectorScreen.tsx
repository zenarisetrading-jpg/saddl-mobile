/**
 * Account Selector Screen
 * PRD Screen 1: Display list of accounts with health status
 *
 * Features:
 * - Account list with health badges
 * - Pull-to-refresh
 * - Empty state ("No accounts available")
 * - Error state ("Cannot load accounts" + Retry)
 * - Loading state
 * - Navigate to Account Health on tap
 */

import React, { useState, useEffect, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MainStackScreenProps } from '../navigation/types';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../services/api';
import { AccountCard } from '../components/AccountCard';
import { SkeletonList } from '../components/SkeletonCard';
import { Button } from '../components/Button';
import { colors, typography, spacing } from '../theme';
import type { Account, ErrorResponse } from '../types';

// ============================================================
// Types
// ============================================================

type NavigationProp = MainStackScreenProps<'AccountSelector'>['navigation'];

// ============================================================
// Component
// ============================================================

export const AccountSelectorScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { logout } = useAuth();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add logout button to header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleLogout}
          style={styles.logoutButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  // Logout handler
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            // Navigation will automatically redirect to login (handled by RootNavigator)
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Initial load
  useEffect(() => {
    loadAccounts();
  }, []);

  // Load accounts from API
  const loadAccounts = async (isRefresh: boolean = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const response = await apiClient.getAccounts();
      setAccounts(response.accounts);
    } catch (err: any) {
      const errorResponse = err as ErrorResponse;
      setError(errorResponse.error || 'Cannot load accounts');
      console.error('Load accounts error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Pull-to-refresh handler
  const onRefresh = useCallback(() => {
    loadAccounts(true);
  }, []);

  // Retry handler for error state
  const onRetry = () => {
    loadAccounts();
  };

  // Navigate to account health/tabs
  const onAccountPress = useCallback((account: Account) => {
    navigation.navigate('AccountTabs', {
      accountId: account.id,
      accountName: account.name,
    });
  }, [navigation]);

  // Render item callback (memoized for performance)
  const renderAccountCard = useCallback(({ item }: { item: Account }) => (
    <AccountCard
      account={item}
      onPress={() => onAccountPress(item)}
    />
  ), [onAccountPress]);

  // ============================================================
  // Render Functions
  // ============================================================

  // Loading State (Initial Load) - Use Skeleton
  if (isLoading && !isRefreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <SkeletonList count={3} variant="account" />
      </SafeAreaView>
    );
  }

  // Error State
  if (error && accounts.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Cannot load accounts</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <Button
            title="Retry"
            onPress={onRetry}
            style={styles.retryButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  // Empty State
  if (accounts.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyTitle}>No accounts available</Text>
          <Text style={styles.emptyMessage}>
            Contact your administrator to get access to accounts.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Account List
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={accounts}
        keyExtractor={(item) => item.id}
        renderItem={renderAccountCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent.cyan}
            colors={[colors.accent.cyan]}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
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
  separator: {
    height: 0, // No separator, using card margins instead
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

  // Logout Button
  logoutButton: {
    marginRight: spacing.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  logoutText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.accent.cyan,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.tight,
  },
});
