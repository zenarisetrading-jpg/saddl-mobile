/**
 * Account Card Component
 * Displays account information in a tappable card
 * PRD: Shows account name, health status badge, last updated timestamp
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';
import { StatusBadge } from './StatusBadge';
import type { Account } from '../types';

// ============================================================
// Types
// ============================================================

interface AccountCardProps {
  account: Account;
  onPress: () => void;
}

// ============================================================
// Component
// ============================================================

export const AccountCard: React.FC<AccountCardProps> = React.memo(({ account, onPress }) => {
  const lastUpdatedText = formatLastUpdated(account.last_updated);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        {/* Account Name */}
        <Text style={styles.accountName} numberOfLines={1}>
          {account.name}
        </Text>

        {/* Bottom Row: Status Badge + Timestamp */}
        <View style={styles.bottomRow}>
          <StatusBadge status={account.health_status} size="small" />
          <Text style={styles.timestamp}>{lastUpdatedText}</Text>
        </View>
      </View>

      {/* Chevron Indicator */}
      <View style={styles.chevron}>
        <Text style={styles.chevronText}>›</Text>
      </View>
    </TouchableOpacity>
  );
});

// ============================================================
// Helpers
// ============================================================

function formatLastUpdated(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      // Format as date
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  } catch (error) {
    return 'Unknown';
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
    flexDirection: 'row',
    alignItems: 'center',
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Elevation for Android
    elevation: 2,
    // Minimum touch target height
    minHeight: 80,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  accountName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  timestamp: {
    fontSize: typography.fontSize.xs,
    color: colors.text.muted,
    fontWeight: typography.fontWeight.medium,
  },
  chevron: {
    marginLeft: spacing.sm,
    justifyContent: 'center',
  },
  chevronText: {
    fontSize: 28,
    color: colors.text.muted,
    fontWeight: typography.fontWeight.bold,
  },
});
