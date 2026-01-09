/**
 * Responsive Layout Hook
 * Detects device type and provides responsive utilities
 */

import { useState, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';

// ============================================================
// Types
// ============================================================

export type DeviceType = 'phone' | 'tablet';

interface ResponsiveValues {
  isTablet: boolean;
  isPhone: boolean;
  deviceType: DeviceType;
  screenWidth: number;
  screenHeight: number;
  // PRD: Max 3 cards (phone), 5 cards (tablet)
  maxCardsVisible: number;
}

// ============================================================
// Constants
// ============================================================

// Breakpoint: Devices with width >= 768px are considered tablets
const TABLET_BREAKPOINT = 768;

// ============================================================
// Hook
// ============================================================

export const useResponsive = (): ResponsiveValues => {
  const [dimensions, setDimensions] = useState(() => {
    const { width, height } = Dimensions.get('window');
    return { width, height };
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions({ width: window.width, height: window.height });
    });

    return () => subscription?.remove();
  }, []);

  const isTablet = dimensions.width >= TABLET_BREAKPOINT;
  const isPhone = !isTablet;

  // PRD requirement: 3 cards before scroll (mobile), 5 cards (tablet)
  const maxCardsVisible = isTablet ? 5 : 3;

  return {
    isTablet,
    isPhone,
    deviceType: isTablet ? 'tablet' : 'phone',
    screenWidth: dimensions.width,
    screenHeight: dimensions.height,
    maxCardsVisible,
  };
};
