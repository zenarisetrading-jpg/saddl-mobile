/**
 * Account Tabs Wrapper
 * Wraps AccountTabs with proper route params
 */

import React from 'react';
import type { MainStackScreenProps } from './types';
import { AccountTabs } from './AccountTabs';

type Props = MainStackScreenProps<'AccountTabs'>;

export const AccountTabsWrapper: React.FC<Props> = ({ route }) => {
  const { accountId } = route.params;
  return <AccountTabs accountId={accountId} />;
};
