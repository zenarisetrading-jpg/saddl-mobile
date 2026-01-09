/**
 * Navigation Type Definitions
 * Type-safe navigation for React Navigation
 */

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// ============================================================
// Auth Stack
// ============================================================

export type AuthStackParamList = {
  Login: undefined;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

// ============================================================
// Main Stack
// ============================================================

export type MainStackParamList = {
  AccountSelector: undefined;
  AccountHealth: { accountId: string; accountName: string };
  AccountTabs: { accountId: string; accountName: string };
};

export type MainStackScreenProps<T extends keyof MainStackParamList> =
  NativeStackScreenProps<MainStackParamList, T>;

// ============================================================
// Bottom Tabs (nested inside AccountTabs in MainStack)
// ============================================================

export type AccountTabsParamList = {
  Health: { accountId: string };
  Insights: { accountId: string };
  Impact: { accountId: string };
};

export type AccountTabsScreenProps<T extends keyof AccountTabsParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<AccountTabsParamList, T>,
    MainStackScreenProps<keyof MainStackParamList>
  >;

// ============================================================
// Root Navigator
// ============================================================

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
