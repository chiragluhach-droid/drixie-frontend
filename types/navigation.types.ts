// types/navigation.types.ts
/**
 * Navigation Type Definitions
 * 
 * Centralized type definitions for all navigation-related types.
 * This ensures type safety across the application's navigation.
 */

import { NavigationProp } from '@react-navigation/native';

/**
 * Authentication Route Parameters
 */
export type AuthStackParamList = {
  welcome: undefined;
  login: undefined;
};

/**
 * Authenticated App Route Parameters
 */
export type AppStackParamList = {
  '(tabs)': undefined;
  'screens/NewRequestScreen': undefined;
  'screens/Details': { requestId?: string };
  'requestForm/[category]': { category: string };
  'screens/RequestSuccessScreen': { requestId: string };
  'screens/track_req': undefined;
  'screens/HelpdeskContactScreen': undefined;
  'screens/NotificationScreen': undefined;
  'screens/PendingActionsScreen': undefined;
  'views/Community': undefined;
};

/**
 * Tab Route Parameters
 */
export type TabParamList = {
  index: undefined;
  'new-request': undefined;
  'track_req': undefined;
  settings: undefined;
};

/**
 * Root Navigation Type
 * Combines all route parameter lists
 */
export type RootStackParamList = AuthStackParamList & AppStackParamList;

/**
 * Navigation Prop Types
 * Use these for typing navigation props in components
 */
export type AuthNavigationProp = NavigationProp<AuthStackParamList>;
export type AppNavigationProp = NavigationProp<AppStackParamList>;
export type RootNavigationProp = NavigationProp<RootStackParamList>;
