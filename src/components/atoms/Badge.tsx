import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from './Text';

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  /** Text displayed inside the badge. */
  label: string;
  /** Semantic color variant. Defaults to `'neutral'`. */
  variant?: BadgeVariant;
  /** Size preset. Defaults to `'md'`. */
  size?: BadgeSize;
  /** Optional container style override. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Compact pill badge atom for categories, difficulty levels, and counts.
 */
export function Badge({
  label,
  variant = 'neutral',
  size = 'md',
  style,
}: BadgeProps): React.JSX.Element {
  const { theme } = useTheme();

  const palette: Record<BadgeVariant, { bg: string; text: string }> = {
    primary: {
      bg: theme.colors.primaryLight,
      text: theme.colors.primary,
    },
    secondary: {
      bg: theme.colors.secondaryLight,
      text: theme.colors.secondary,
    },
    success: {
      bg: theme.colors.successLight,
      text: theme.colors.success,
    },
    warning: {
      bg: theme.colors.warningLight,
      text: theme.colors.warning,
    },
    error: {
      bg: theme.colors.errorLight,
      text: theme.colors.error,
    },
    neutral: {
      bg: theme.colors.surfaceElevated,
      text: theme.colors.textSecondary,
    },
  };

  const current = palette[variant];

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : { paddingVertical: theme.spacing.xs },
        {
          backgroundColor: current.bg,
          borderRadius: theme.borderRadius.full,
          paddingHorizontal:
            size === 'sm' ? theme.spacing.sm : theme.spacing.sm + 4,
        },
        style,
      ]}
    >
      <Text
        variant={size === 'sm' ? 'caption' : 'label'}
        color={current.text}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSm: {
    paddingVertical: 2,
  },
});
