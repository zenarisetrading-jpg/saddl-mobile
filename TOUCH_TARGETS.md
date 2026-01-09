# Touch Target Size Documentation

## Accessibility Compliance

**Standard:** Apple HIG and Material Design both recommend a **minimum 44x44pt touch target** for interactive elements.

**Status:** ✅ All interactive elements meet or exceed accessibility guidelines.

---

## Interactive Elements

### 1. Button Component
**File:** `src/components/Button.tsx`

- **Minimum Height:** 48px
- **Padding:** 14px vertical, 24px horizontal
- **Total Touch Area:** 48px × 80px+ (width varies with text)
- **Status:** ✅ Exceeds 44pt minimum

**Usage:**
- Login button
- Retry buttons (error states)
- Primary/secondary actions

---

### 2. Input Component
**File:** `src/components/Input.tsx`

- **Minimum Height:** 48px
- **Padding:** 14px vertical, 16px horizontal
- **Total Touch Area:** 48px × full width
- **Status:** ✅ Exceeds 44pt minimum

**Usage:**
- Email input (login)
- Password input (login)

---

### 3. Account Card
**File:** `src/components/AccountCard.tsx`

- **Minimum Height:** 80px (explicitly set)
- **Padding:** 16px all sides
- **Total Touch Area:** 80px × full width
- **Status:** ✅ Far exceeds 44pt minimum

**Usage:**
- Account list items (tappable to navigate)

**Code Reference:**
```typescript
card: {
  minHeight: 80, // Line 111
  padding: spacing.lg, // 16px
}
```

---

### 4. Logout Button (Header)
**File:** `src/screens/AccountSelectorScreen.tsx`

- **Text Size:** 12px (small) with uppercase styling
- **Padding:** 4px vertical, 8px horizontal
- **Hit Slop:** `{ top: 10, bottom: 10, left: 10, right: 10 }` (Line 62)
- **Effective Touch Area:** ~24px + 20px = **44px × 44px**
- **Status:** ✅ Meets 44pt minimum with hitSlop

**Code Reference:**
```typescript
<TouchableOpacity
  onPress={handleLogout}
  style={styles.logoutButton}
  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // Expands touch area
>
```

---

### 5. Tab Bar Buttons
**File:** `src/navigation/AccountTabs.tsx`

- **Tab Bar Height:** 60px (explicitly set)
- **Label Font Size:** 11px
- **Icon Size:** 20px (emoji)
- **Total Touch Area:** 60px × ~80px per tab
- **Status:** ✅ Exceeds 44pt minimum

**Code Reference:**
```typescript
tabBarStyle: {
  height: 60, // Line 32
}
```

---

### 6. Status Badge (Non-Interactive)
**File:** `src/components/StatusBadge.tsx`

- **Height:** 24px (small), 28px (medium)
- **Status:** ⚪ Not interactive - display only
- **No touch target required**

---

### 7. Insight Card (Non-Interactive)
**File:** `src/components/InsightCard.tsx`

- **Padding:** 16px
- **Status:** ⚪ Not interactive - display only
- **No touch target required**

---

### 8. Impact Action Card (Non-Interactive)
**File:** `src/components/ImpactActionCard.tsx`

- **Padding:** 16px
- **Status:** ⚪ Not interactive - display only
- **No touch target required**

---

### 9. Metric Card (Non-Interactive)
**File:** `src/components/MetricCard.tsx`

- **Min Height:** 100px
- **Status:** ⚪ Not interactive - display only
- **No touch target required**

---

## Pull-to-Refresh

**Implementation:** React Native `RefreshControl`
- Built-in gesture with platform-appropriate touch handling
- No manual touch target configuration needed
- **Status:** ✅ Platform-handled

**Screens with Pull-to-Refresh:**
- Account Selector Screen
- Account Health Screen
- Insights Screen
- Impact Screen

---

## Navigation Gestures

### Back Button (iOS)
- **Platform:** iOS native back button (top-left)
- **Touch Area:** Standard iOS 44pt
- **Status:** ✅ Platform-handled

### Back Gesture (iOS)
- **Platform:** iOS swipe-from-left edge
- **Status:** ✅ Platform-handled

### Android Back Button
- **Platform:** Android system back button
- **Status:** ✅ Platform-handled

---

## Scroll Interactions

All scrollable areas use React Native `FlatList` or `ScrollView`:
- Touch handling is platform-managed
- No explicit touch target configuration needed
- **Status:** ✅ Platform-handled

---

## Summary

### ✅ Compliance Status

| Element | Min Size | Actual Size | Status |
|---------|----------|-------------|--------|
| Button | 44pt | 48px | ✅ Pass |
| Input | 44pt | 48px | ✅ Pass |
| Account Card | 44pt | 80px | ✅ Pass |
| Logout Button | 44pt | 44px (with hitSlop) | ✅ Pass |
| Tab Bar | 44pt | 60px | ✅ Pass |

### Key Findings

1. **All interactive elements meet or exceed 44pt minimum**
2. **hitSlop used appropriately** for small text buttons (logout)
3. **Non-interactive cards** are display-only (no touch targets needed)
4. **Platform gestures** (pull-to-refresh, back navigation) are handled natively

### Best Practices Applied

1. ✅ **Explicit minHeight** set on cards and buttons
2. ✅ **Adequate padding** for comfortable tapping
3. ✅ **hitSlop prop** used for small header buttons
4. ✅ **Full-width cards** for easy tapping in lists
5. ✅ **Platform-native controls** for standard interactions

---

## Testing Recommendations

### Manual Testing
- [ ] Test all buttons on smallest supported device (iPhone SE)
- [ ] Test with accessibility settings enabled
- [ ] Verify tab bar taps register correctly
- [ ] Test logout button tap area (header)
- [ ] Verify account card taps throughout list

### Accessibility Testing
- [ ] Enable iOS/Android accessibility features
- [ ] Test with VoiceOver/TalkBack
- [ ] Verify focus order is logical
- [ ] Confirm all interactive elements are announced

---

## References

- **Apple HIG:** [Human Interface Guidelines - Touch Targets](https://developer.apple.com/design/human-interface-guidelines/touchscreen-gestures)
- **Material Design:** [Touch Targets - Accessibility](https://m3.material.io/foundations/accessible-design/overview)
- **WCAG 2.1:** [Success Criterion 2.5.5 (Target Size)](https://www.w3.org/WAI/WCAG21/Understanding/target-size.html)

---

**Last Updated:** January 8, 2026
**Status:** ✅ All interactive elements compliant
