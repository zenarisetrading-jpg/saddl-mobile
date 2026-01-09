/**
 * Typography System
 * Extracted from desktop ui/styles.py
 *
 * Font weights: 800 for headers, 600-700 for labels, 400-500 for body
 */

export const typography = {
  // Font sizes
  fontSize: {
    xs: 11,          // 0.7rem equivalent
    sm: 12,          // 0.75rem equivalent
    base: 14,        // Base body text
    md: 16,          // Medium text
    lg: 20,          // 1.25rem
    xl: 24,          // 1.5rem - Large headings
    xxl: 28,         // Hero values (mobile optimized)
    xxxl: 32,        // 2rem - Desktop hero values
  },

  // Font weights
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },

  // Letter spacing (for uppercase labels)
  letterSpacing: {
    tight: 0.5,
    normal: 1,
    wide: 1.2,
    wider: 1.5,
  },

  // Line heights
  lineHeight: {
    tight: 1,
    normal: 1.2,
    relaxed: 1.5,
  },
} as const;

export type Typography = typeof typography;
