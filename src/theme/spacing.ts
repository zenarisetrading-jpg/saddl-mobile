/**
 * Spacing System
 * Extracted from desktop ui/styles.py
 *
 * Base unit: 8px
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const borderRadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
} as const;

export const cardPadding = {
  compact: {
    vertical: 12,
    horizontal: 16,
  },
  standard: {
    vertical: 20,
    horizontal: 16,
  },
} as const;

export type Spacing = typeof spacing;
export type BorderRadius = typeof borderRadius;
