# SADDLE AdPulse Mobile

Read-only mobile companion app for PPC insights and account health monitoring.

## Purpose

This mobile app provides agency owners and PPC leads with quick access to:
- Account health scores at a glance
- Key insights and watchouts
- Recent optimization impact tracking
- Pre-client call account review

**Important:** This is a **READ-ONLY** app. No optimization, no configuration changes, no bulk actions. Pure presentation layer for quick status checks.

## Architecture

**Frontend:** React Native (Expo) with TypeScript
**Backend:** Python (existing desktop backend)
**Communication:** REST API with JWT authentication

### Key Principle

This app is a **THIN PRESENTATION LAYER** only:
- ✅ Display data from backend APIs
- ✅ Match desktop visual design
- ✅ Provide mobile-optimized UX
- ❌ NO business logic recreation
- ❌ NO optimization algorithms
- ❌ NO data processing

All intelligence lives in the Python backend (`/desktop` folder).

## Project Structure

```
mobile/
├── App.tsx                 # Root app component
├── src/
│   ├── theme/              # Visual design system (from desktop)
│   │   ├── colors.ts
│   │   ├── spacing.ts
│   │   └── typography.ts
│   ├── types/              # TypeScript type definitions
│   │   ├── api.ts
│   │   └── index.ts
│   ├── services/           # API client
│   │   ├── api.ts          # HTTP client with auth
│   │   └── mockData.ts     # Mock data for development
│   ├── contexts/           # React contexts
│   │   └── AuthContext.tsx # Authentication state
│   ├── navigation/         # React Navigation setup
│   │   ├── RootNavigator.tsx
│   │   ├── AuthStack.tsx
│   │   ├── MainStack.tsx
│   │   └── types.ts
│   ├── screens/            # Screen components
│   │   ├── LoginScreen.tsx
│   │   └── AccountSelectorScreen.tsx (Phase 3)
│   └── components/         # Reusable UI components
│       ├── Button.tsx
│       └── Input.tsx
├── API_CONTRACTS.md        # Backend API specification
├── package.json
└── README.md
```

## Setup

### Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac only) or Android Emulator
- Backend API running (see API_CONTRACTS.md)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS (Mac only)
npm run ios

# Run on Android
npm run android

# Run on web (for quick testing)
npm run web
```

## Development Mode

By default, the app expects a backend API at:
- Development: `http://localhost:8000/api`
- Production: `https://api.saddle.app/api`

To use mock data during development (if backend is not ready):

1. Edit `src/services/api.ts`
2. Set `USE_MOCK_DATA = true`
3. Mock responses from `mockData.ts` will be used

## Backend API Requirements

This app requires the following REST API endpoints:

- `POST /api/auth/login` - User authentication
- `GET /api/accounts` - List accounts
- `GET /api/accounts/:id/health` - Account health overview
- `GET /api/accounts/:id/insights` - Key insights
- `GET /api/accounts/:id/impact` - Recent impact actions

See `API_CONTRACTS.md` for detailed specifications.

## Build Phases

### ✅ Phase 1 - Foundation (COMPLETE)
- Visual design system extracted from desktop
- Project structure and dependencies
- API client with retry logic
- TypeScript type definitions

### ✅ Phase 2 - Authentication (COMPLETE)
- Login screen UI
- JWT authentication flow
- AuthContext for state management
- Navigation structure with auth flow

### 🔄 Phase 3 - Account Selector (In Progress)
- Account list screen
- Pull-to-refresh
- Health status badges
- Empty/error states

### 📋 Phase 4 - Account Health (Planned)
- Health overview screen
- Metric cards
- Last action impact
- Bottom tab navigation

### 📋 Phase 5 - Insights & Impact (Planned)
- Insights screen (Screen 3)
- Impact screen (Screen 4)
- Card-based layouts
- Scroll optimization

### 📋 Phase 6 - Polish (Planned)
- Tablet layout adjustments
- Loading states
- Error boundaries
- Touch target optimization

### 📋 Phase 7 - Validation (Planned)
- End-to-end testing
- PRD compliance check
- Deployment preparation

## Visual Design

### Color Palette

Matches desktop app (`ui/theme.py`, `ui/styles.py`):

- **Primary Brand:** Wine/Purple (#5B556F, #464156)
- **Accent:** Cyan (#22d3ee)
- **Status:** Green (#10B981), Red (#ef4444), Yellow (#f59e0b)
- **Background:** Deep Navy (#151b26, #1e2736)
- **Text:** Light Silver (#F5F5F7), Muted (#8F8CA3)

### Typography

- **Headers:** 800 weight, uppercase, letter-spacing 0.1-0.5em
- **Body:** 400-500 weight, 14px base
- **Labels:** 600-700 weight, 11-12px, uppercase

### Spacing

- Base unit: 8px
- Card padding: 16-20px
- Border radius: 8-12px
- Minimum touch target: 44px

## Testing

```bash
# Run TypeScript type checking
npm run tsc

# Run linter
npm run lint

# Run tests (when added)
npm test
```

## Deployment

### iOS (TestFlight)

```bash
# Build for iOS
eas build --platform ios

# Submit to TestFlight
eas submit --platform ios
```

### Android (Google Play Internal Testing)

```bash
# Build for Android
eas build --platform android

# Submit to Play Store
eas submit --platform android
```

See Expo EAS documentation for detailed deployment instructions.

## Security

- JWT tokens stored in AsyncStorage (encrypted on device)
- HTTPS required for production
- 15-second request timeout
- Automatic logout on 401 responses
- No sensitive data cached on device

## Support

For issues or questions:
1. Check `API_CONTRACTS.md` for backend requirements
2. Review desktop app code for visual patterns
3. Contact backend team for API implementation

## License

Proprietary - SADDLE AdPulse

---

**Current Status:** Phase 2 Complete - Ready for Phase 3 (Account Selector)
**Next Step:** Build account list screen with real API integration
