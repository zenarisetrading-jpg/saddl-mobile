# Testing Guide - SADDLE AdPulse Mobile

## Pre-Test Checklist

✅ **All dependencies installed** - npm list shows all packages
✅ **TypeScript compiles** - npx tsc --noEmit passes
✅ **Project structure complete** - All Phase 1 & 2 files created

## Quick Start Testing

### Option 1: Start Development Server

```bash
cd /Users/zayaanyousuf/Documents/Amazon\ PPC/saddle/saddle/mobile
npm start
```

This will:
1. Start the Expo development server
2. Show QR code for testing on physical device
3. Provide options to run on iOS simulator or Android emulator

**Controls:**
- Press `i` - Open iOS simulator
- Press `a` - Open Android emulator
- Press `w` - Open in web browser (quick visual test)
- Press `r` - Reload app
- Press `m` - Toggle menu
- Press `q` - Quit

### Option 2: Direct Platform Launch

**iOS (Mac only):**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```

**Web (Quick Visual Test):**
```bash
npm run web
```

## What to Test

### 1. App Launch
- [ ] App starts without crashes
- [ ] Loading screen appears briefly (checking for stored token)
- [ ] Login screen appears (no token stored yet)

### 2. Login Screen UI

**Visual Elements:**
- [ ] "SADDLE" branding with "AdPulse Mobile" tagline
- [ ] "SIGN IN" form title
- [ ] Email input field with label
- [ ] Password input field with label (obscured text)
- [ ] "Remember me" checkbox
- [ ] "LOGIN" button (wine/purple color #464156)
- [ ] "Forgot password?" link (cyan #22d3ee)
- [ ] Footer text: "Read-only mobile companion..."

**Colors (Dark Theme):**
- [ ] Background: Deep navy (#151b26)
- [ ] Form card: Lighter navy (#1e2736)
- [ ] Text: Light silver (#F5F5F7)
- [ ] Accent: Cyan (#22d3ee)
- [ ] Borders: Navy borders (#2d3a4f)

**Typography:**
- [ ] App name: Large, bold, uppercase
- [ ] Labels: Uppercase, letter-spacing
- [ ] Button text: Uppercase, semi-bold

### 3. Form Validation

**Test Empty Submission:**
1. Leave email and password blank
2. Tap "LOGIN" button
3. [ ] Email error: "Email is required"
4. [ ] Password error: "Password is required"

**Test Invalid Email:**
1. Enter: `notanemail`
2. Enter password: `anything123`
3. Tap "LOGIN"
4. [ ] Email error: "Invalid email format"

**Test Short Password:**
1. Enter valid email: `test@example.com`
2. Enter password: `short`
3. Tap "LOGIN"
4. [ ] Password error: "Password must be at least 8 characters"

### 4. Mock Login (Backend Not Running)

**Expected Behavior:**
Since backend isn't implemented yet, you'll see a network error.

1. Enter valid email: `demo@saddle.app`
2. Enter valid password: `TestPass123!`
3. Tap "LOGIN"
4. [ ] Button shows loading spinner
5. [ ] After timeout: Error banner appears with network error message
6. [ ] Button becomes enabled again

**To Enable Mock Mode:**
Edit `src/services/api.ts` and add at the top of the `login` method:

```typescript
// TEMPORARY: Return mock data for testing
return mockLoginResponse;
```

Then test again - it should navigate to Account Selector screen (placeholder).

### 5. Navigation Flow

**With Mock Data Enabled:**
1. Login successfully
2. [ ] Navigate to "Accounts" screen (placeholder)
3. [ ] Screen shows "Account Selector - Phase 3 - Coming Soon"
4. [ ] Header shows "Accounts" title
5. [ ] Navigation is smooth, no crashes

### 6. Keyboard Behavior (Mobile Only)

1. Tap email input
2. [ ] Keyboard appears
3. [ ] Login form shifts up (KeyboardAvoidingView)
4. [ ] Scroll works if needed
5. [ ] Tap outside input - keyboard dismisses

### 7. Remember Me Checkbox

1. Tap checkbox
2. [ ] Checkbox fills with cyan color
3. [ ] Checkmark appears
4. [ ] Tap again - checkbox clears
(Note: Functionality not implemented yet, token always persists)

### 8. Forgot Password Link

1. Tap "Forgot password?"
2. [ ] Alert appears: "Contact your administrator for password reset."
3. [ ] Tap OK - alert dismisses

### 9. Touch Targets (Mobile)

All interactive elements should be easy to tap:
- [ ] Input fields are large enough
- [ ] Button is at least 44px tall
- [ ] Checkbox is tappable
- [ ] Links are tappable

### 10. Safe Area (iPhone with Notch)

On devices with notch/dynamic island:
- [ ] Content doesn't overlap status bar
- [ ] Content doesn't overlap home indicator
- [ ] SafeAreaView working correctly

## Common Issues & Solutions

### Issue: "Cannot find module 'react-native-screens'"
**Solution:**
```bash
cd ios && pod install && cd ..
npm start -- --reset-cache
```

### Issue: Metro bundler crashes
**Solution:**
```bash
rm -rf node_modules
npm install
npm start -- --reset-cache
```

### Issue: TypeScript errors in IDE but compiles fine
**Solution:** Restart your IDE/TypeScript server

### Issue: "Network request failed"
**Expected for now** - Backend API not implemented yet. Enable mock mode in `api.ts`.

### Issue: Expo Go app version mismatch
**Solution:** Update Expo Go app on your phone to latest version

## Performance Checks

- [ ] App launches in < 3 seconds
- [ ] Navigation transitions are smooth (60fps)
- [ ] Input typing has no lag
- [ ] Button press feedback is immediate
- [ ] No memory leaks (check with React DevTools)

## Visual Regression Checks

Compare mobile UI with desktop screenshots:

**Desktop Reference:** `/desktop/ui/theme.py`, `/desktop/ui/styles.py`

- [ ] Colors match desktop theme
- [ ] Typography matches desktop (weights, sizes)
- [ ] Spacing feels consistent
- [ ] Button styling similar to desktop
- [ ] Form inputs match desktop input style

## Next Steps After Testing

If all tests pass:
1. Document any visual inconsistencies
2. Proceed to Phase 3 (Account Selector)
3. Implement real backend API integration

If issues found:
1. Note error messages
2. Check console logs
3. Verify file structure matches specification
4. Review TypeScript errors

## Test Results Template

```
Date: ___________
Tester: ___________
Platform: [ ] iOS  [ ] Android  [ ] Web

✅ App Launch
✅ Login Screen UI
✅ Form Validation
⚠️  Mock Login (backend not ready)
✅ Navigation Flow
✅ Keyboard Behavior
✅ Touch Targets
✅ Safe Area Support

Issues Found:
-

Notes:
-

Ready for Phase 3: [ ] Yes  [ ] No
```

---

**Current Status:** Ready for testing
**Backend Required:** Not yet (mock mode available)
**Estimated Test Time:** 15-20 minutes
