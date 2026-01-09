/**
 * Account Tabs Navigator
 * Bottom tab navigation for account details
 * Tabs: Health (default), Insights, Impact
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { AccountTabsParamList } from './types';
import { AccountHealthScreen } from '../screens/AccountHealthScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { ImpactScreen } from '../screens/ImpactScreen';
import { colors, typography } from '../theme';

const Tab = createBottomTabNavigator<AccountTabsParamList>();

interface AccountTabsProps {
  accountId: string;
}

export const AccountTabs: React.FC<AccountTabsProps> = ({ accountId }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent.cyan, // #22d3ee
        tabBarInactiveTintColor: colors.text.muted, // #8F8CA3
        tabBarStyle: {
          backgroundColor: colors.background.secondary, // #1e2736
          borderTopColor: colors.border.default, // #2d3a4f
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: typography.fontSize.xs,
          fontWeight: typography.fontWeight.bold,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        },
      }}
    >
      <Tab.Screen
        name="Health"
        component={AccountHealthScreen}
        initialParams={{ accountId }}
        options={{
          tabBarIcon: ({ color }) => <TabIcon emoji="💚" color={color} />,
          tabBarLabel: 'Health',
        }}
      />
      <Tab.Screen
        name="Insights"
        component={InsightsScreen}
        initialParams={{ accountId }}
        options={{
          tabBarIcon: ({ color }) => <TabIcon emoji="💡" color={color} />,
          tabBarLabel: 'Insights',
        }}
      />
      <Tab.Screen
        name="Impact"
        component={ImpactScreen}
        initialParams={{ accountId }}
        options={{
          tabBarIcon: ({ color }) => <TabIcon emoji="📊" color={color} />,
          tabBarLabel: 'Impact',
        }}
      />
    </Tab.Navigator>
  );
};

// ============================================================
// Tab Icon Component
// ============================================================

interface TabIconProps {
  emoji: string;
  color: string;
}

const TabIcon: React.FC<TabIconProps> = ({ emoji }) => {
  // Use emoji as icon (simple approach for v1.0)
  // In production, you'd use react-native-vector-icons or similar
  return <span style={{ fontSize: 24 }}>{emoji}</span>;
};
