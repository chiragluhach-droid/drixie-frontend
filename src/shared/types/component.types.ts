/**
 * Component Props Types
 * Reusable prop type definitions for components
 */

import { ReactNode } from 'react';
import { ViewStyle, TextStyle } from 'react-native';

// ============================================
// Layout Props
// ============================================

export interface ScreenLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  scrollable?: boolean;
  contentStyle?: ViewStyle;
  refreshControl?: ReactNode;
}

export interface HeaderProps {
  title?: string;
  username?: string;
  showBack?: boolean;
  showNotifications?: boolean;
  onBackPress?: () => void;
  onNotificationPress?: () => void;
  style?: ViewStyle;
}

// ============================================
// Form Props
// ============================================

export interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  editable?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  style?: ViewStyle;
  inputStyle?: TextStyle;
}

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export interface DropdownProps {
  value: string;
  items: { label: string; value: string }[];
  onValueChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  style?: ViewStyle;
}

// ============================================
// Card Props
// ============================================

export interface CardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  onPress?: () => void;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
}

export interface ActionCardProps {
  icon: any;
  text: string;
  onPress: () => void;
  badge?: number;
  style?: ViewStyle;
}

// ============================================
// List Props
// ============================================

export interface ListItemProps {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: any;
  rightElement?: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: any;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: ViewStyle;
}

// ============================================
// Modal Props
// ============================================

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  showCloseButton?: boolean;
  style?: ViewStyle;
}

export interface AlertProps {
  visible: boolean;
  type?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
}

// ============================================
// Status Props
// ============================================

export interface LoadingProps {
  visible: boolean;
  message?: string;
  fullScreen?: boolean;
}

export interface ErrorProps {
  message: string;
  onRetry?: () => void;
  style?: ViewStyle;
}

export interface BadgeProps {
  count: number;
  max?: number;
  showZero?: boolean;
  style?: ViewStyle;
}

// ============================================
// Navigation Props
// ============================================

export interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

export interface StackHeaderProps {
  title: string;
  canGoBack?: boolean;
  onBackPress?: () => void;
}
