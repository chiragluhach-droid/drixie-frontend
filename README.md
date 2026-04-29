# AlmaMate - OneStop Campus Solution

![AlmaMate](https://img.shields.io/badge/AlmaMate-v1.0.0-red.svg)
[![React Native](https://img.shields.io/badge/React%20Native-0.81.4-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![Production Ready](https://img.shields.io/badge/Status-Production%20Ready-brightgreen.svg)](./PRODUCTION_READY.md)

**A professional, type-safe React Native application for comprehensive campus management and student services.**

---

## Features

### Authentication & Security
- **OTP-based Authentication** - Secure login with device verification
- **Location-based Security** - Device location tracking for enhanced security
- **Secure Storage** - Encrypted credential management with Expo SecureStore
- **Professional Logger** - Production-ready logging with colored development output

### Student Dashboard
- **Personalized Dashboard** - View campus news, notifications, and quick actions
- **Profile Management** - Complete student profile with academic information
- **Real-time Updates** - Live campus news carousel and notifications

### Request Management
- **Dynamic Forms** - Category-based request submission
- **Request Tracking** - Monitor status of submitted requests
- **Document Upload** - Attach documents to support requests
- **Request History** - View all past requests and their status

### User Experience
- **Modern UI/UX** - Clean, intuitive interface design
- **Dark Mode Support** - Automatic theme switching
- **Cross-platform** - iOS, Android, and Web support
- **Responsive Design** - Optimized for all screen sizes
- **Custom Tab Bar** - Custom bottom navigation with icons

---

## Architecture Overview

### Entry, Routing, and Layout
- **Root entry**: app/_layout.tsx loads fonts, manages splash screen, wraps the app with ErrorBoundary and AuthProvider.
- **Routing**: Expo Router groups separate authenticated screens under app/(app) and unauthenticated screens under app/(auth).
- **Navigation flow**: app/(app)/_layout.tsx defines the main stack and screen ordering, while app/(app)/(tabs) hosts the tabbed screens.

### State and Authentication
- **AuthContext**: contexts/AuthContext.tsx stores auth state, user profile, login/logout, and persistence via secure storage.
- **Session storage**: src/shared/services/storage.service.ts uses SecureStore on native and AsyncStorage on web.

### Networking and Services
- **HTTP layer**: src/shared/services/http.service.ts provides a single Axios instance with interceptors and auth token handling.
- **Feature services**: src/features/*/services organize API calls by domain (auth, user, category, query).
- **Device & location**: src/shared/services/device.service.ts and location.service.ts provide device data and geolocation.

### Configuration and Environment
- **Config**: src/config/app.config.ts defines environment-aware values and appConfig used across services.
- **Endpoints**: src/config/api.config.ts centralizes API endpoints.
- **Env wiring**: babel.config.js uses react-native-dotenv to load .env into process.env.

### UI Composition
- **Screens**: app/(app)/screens and app/(app)/views split controller logic and UI layout.
- **Shared components**: components/ contains reusable UI blocks and navigation helpers.
- **Design system**: constants/ and hooks/ handle colors, fonts, and theme helpers.

### Data Models
- **Models**: models/ defines typed models for notifications, requests, pending actions, and community items.

---

## Typical Runtime Flow

1. App starts at app/_layout.tsx, fonts load, splash hides, providers mount.
2. AuthContext checks secure storage for authToken and userData.
3. Router chooses app/(auth) or app/(app) based on auth state.
4. Screens call feature services (authService, userService, queryService).
5. Feature services call httpClient, which applies interceptors and base URL from appConfig.
6. Responses map into models and feed UI in views and components.

---

## Repository Map

```
ONESTOP/
├── app/                    Expo Router entry, routes, and screen groups
├── src/                    Core business logic, services, and configuration
├── components/             Reusable UI components and navigation helpers
├── contexts/               React Context providers (auth)
├── constants/              App constants (colors, fonts)
├── hooks/                  Theme and platform hooks
├── models/                 Data models for screens and services
├── types/                  Navigation type definitions
├── assets/                 Images and fonts
├── android/                Native Android project
├── ios/                    Native iOS project
├── .expo/                  Local Expo metadata and caches
├── .vscode/                Editor settings
├── .env.example            Environment variable template
├── .env.development        Development environment values
├── .env.production         Production environment values
├── .env.local              Local overrides for development
├── .gitignore              Git ignore rules
├── app.json                Expo app configuration
├── babel.config.js         Babel config with dotenv support
├── commands.md             Build and run commands reference
├── eas.json                EAS build profiles
├── env.d.ts                Type declarations for @env
├── eslint.config.js        ESLint configuration
├── expo-env.d.ts           Expo generated type references
├── global.d.ts             Asset type declarations
├── package.json            Scripts and dependencies
├── tsconfig.json           TypeScript configuration
└── README.md               Project documentation
```

---

## Folder Guide

### app/
- **_layout.tsx**: Root layout; loads fonts, manages splash, wraps providers, renders Slot.
- **index.tsx**: Entry route for the router.
- **(auth)/**: Unauthenticated routes.
  - **_layout.tsx**: Auth stack (welcome, login).
  - **welcome.tsx**: Landing screen for unauthenticated users.
  - **login.tsx**: Login screen route for OTP flow.
- **(app)/**: Authenticated routes and UI.
  - **_layout.tsx**: Main stack, registers tabs and detail screens.
  - **(tabs)/**: Bottom tab screens.
    - **index.tsx**: Dashboard.
    - **new-request.tsx**: Start a new request.
    - **track_req.tsx**: Request tracking tab.
    - **settings.tsx**: Profile and settings.
  - **screens/**: Screen controllers for full-screen flows.
    - **Details.tsx**: Detail view controller.
    - **HelpdeskContactScreen.tsx**: Helpdesk contact controller.
    - **LoginScreen.tsx**: Legacy login flow controller.
    - **NewRequestScreen.tsx**: New request controller.
    - **NotificationScreen.tsx**: Notifications controller.
    - **PendingActionsScreen.tsx**: Pending actions controller.
    - **RequestSuccessScreen.tsx**: Post-request success controller.
    - **track_req.tsx**: Tracking screen controller.
  - **views/**: UI-first views used by screens.
    - **Community.tsx**: Community view.
    - **HelpdeskContactView.tsx**: Helpdesk view.
    - **LoginView.tsx**: Login form view.
    - **NewRequestView.tsx**: New request view.
    - **NotificationView.tsx**: Notifications view.
    - **PendingActionsView.tsx**: Pending actions view.
  - **requestForm/**: Dynamic category-based request forms.
    - **[category].tsx**: Dynamic form route by category.

### src/
- **config/**
  - **api.config.ts**: Central API endpoint definitions.
  - **app.config.ts**: Environment-aware configuration and appConfig.
  - **index.ts**: Barrel exports for configuration.
- **features/**
  - **auth/services**: OTP login, logout, device/location usage.
  - **category/services**: Category and subcategory fetch.
  - **query/services**: Query creation, tracking, attachments.
  - **user/services**: Profile fetch and updates.
  - **index.ts**: Feature service exports.
- **shared/**
  - **services/**: Cross-cutting services (logger, storage, device, location, http, notifications).
  - **types/**: Shared API and component types.
  - **index.ts**: Shared exports.
- **index.ts**: Root export for shared and feature modules.

### components/
- **ActionButton.tsx**: Shared action CTA component.
- **AttachmentPreviewModal(.web).tsx**: Attachment preview modal with web variant.
- **CampusNewsCarousel.tsx**: Carousel for news content.
- **CustomTabBar.tsx**: Custom bottom tab bar implementation.
- **DashboardHeader.tsx**: Header for the dashboard.
- **RequestForm.tsx**: Request form component.
- **navigation/**: Navigation helpers and error boundary.
- **ui/**: Platform-specific UI primitives.

### contexts/
- **AuthContext.tsx**: Auth state, login/logout, profile persistence.

### constants/
- **Colors.ts**: Color palette.
- **Fonts.ts**: Font family names and sizes.

### hooks/
- **useColorScheme(.web).ts**: Theme detection for native and web.
- **useThemeColor.ts**: Theme color utility.

### models/
- **CommunityModel.ts**: Community data model.
- **NotificationModel.ts**: Notification model.
- **PendingActionsModel.ts**: Pending actions model.
- **TrackRequestModel.ts**: Request tracking model.

### types/
- **navigation.types.ts**: Navigation type definitions.

### assets/
- **images/**: App icons, illustrations, and UI imagery.
- **fonts/**: Custom fonts (AbrilFatface, Montserrat, SpaceMono).

### android/
- Native Android project generated by Expo prebuild.
- **app/src/main/AndroidManifest.xml** defines permissions and app configuration.

### ios/
- Native iOS project generated by Expo prebuild.
- Contains Xcode project, assets, and Info.plist.

---

## Configuration

### Environment Variables

Environment files are used through the dotenv Babel plugin and app config:

```env
API_BASE_URL=http://193.203.162.79:3240/api/v1
API_TIMEOUT=15000
APP_ENV=development
LOG_LEVEL=debug
```

**Files**
- **.env.example**: Template for new environments.
- **.env.development**: Development defaults.
- **.env.production**: Production defaults.
- **.env.local**: Local overrides.

### App Configuration
- **app.json**: Expo app settings, permissions, icons, plugins.
- **eas.json**: EAS build profiles for development, preview, production.
- **babel.config.js**: Loads .env and enables Expo presets.

---

## Scripts

```bash
npm start              # Start Expo dev server
npm run start:dev      # Copy .env.development -> .env and start
npm run start:prod     # Copy .env.production -> .env and start
npm run ios            # Run on iOS simulator
npm run android        # Run on Android emulator
npm run web            # Run in web browser
npm run check:types    # TypeScript type checking
npm run check:console  # Check for console.log usage
npm run lint           # Run ESLint
npm run clean          # Clear cache and restart
```

---

## Build & Deployment

### Development Build

```bash
npm install -g eas-cli
eas build:configure
eas build --profile development --platform ios
eas build --profile development --platform android
```

### Production Build

```bash
eas build --profile production --platform ios
eas build --profile production --platform android
eas submit --platform ios
eas submit --platform android
```

---

## Testing

```bash
npm run check:types
npm run check:console
npm run lint
```

---

## Troubleshooting

**Issue: Dependencies installation fails**

```bash
npm install --legacy-peer-deps
```

**Issue: Metro bundler cache issues**

```bash
npm run clean
```

**Issue: iOS build fails**

```bash
cd ios && pod install && cd ..
```

---