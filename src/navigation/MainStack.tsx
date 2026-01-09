/**
 * Main Stack Navigator
 * Handles authenticated app flow
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AccountSelectorScreen } from '../screens/AccountSelectorScreen';
import { AccountTabsWrapper } from './AccountTabsWrapper';
import type { MainStackParamList } from './types';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.background.secondary,
        },
        headerTintColor: colors.text.primary,
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 18,
        },
        contentStyle: { backgroundColor: colors.background.primary },
      }}
    >
      <Stack.Screen
        name="AccountSelector"
        component={AccountSelectorScreen}
        options={{ title: 'Accounts' }}
      />
      <Stack.Screen
        name="AccountTabs"
        component={AccountTabsWrapper}
        options={({ route }) => ({
          title: route.params.accountName,
        })}
      />
    </Stack.Navigator>
  );
};
