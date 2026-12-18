import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from './Text';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  /** Button label text. */
  title: string;
  /** Callback fired when the button is pressed. */
  onPress: () => void;
  /** Visual style variant. Defaults to `'primary'`. */
  variant?: ButtonVariant;
  /** Padding and font size preset. Defaults to `'md'`. */
  size?: ButtonSize;
  /** Disables interaction and applies muted styling. */
  disabled?: boolean;
  /** Displays a loading spinner and disables interaction. */
  loading?: boolean;
  /** Stretches button to full container width. */
  fullWidth?: boolean;
  /** Optional container style override. */
  style?: StyleProp<ViewStyle>;
  /** Accessibility/test identifier. */
  testID?: string;
}

/**
 * Themed pressable button atom supporting variants, sizes, and loading state.
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  testID,
}: ButtonProps): React.JSX.Element {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;

  const variantStyles: Record<
    ButtonVariant,
    { bg: string; border: string; text: string }
  > = {
    primary: {
      bg: theme.colors.primary,
      border: theme.colors.primary,
      text: theme.colors.textInverse,
    },
    secondary: {
      bg: theme.colors.secondary,
      border: theme.colors.secondary,
      text: theme.colors.textInverse,
    },
    outline: {
      bg: 'transparent',
      border: theme.colors.border,
      text: theme.colors.text,
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      text: theme.colors.primary,
    },
    danger: {
      bg: theme.colors.error,
      border: theme.colors.error,
      text: theme.colors.textInverse,
    },
  };

  const sizeStyles: Record<ButtonSize, ViewStyle> = {
    sm: {
      paddingVertical: theme.spacing.xs + 2,
      paddingHorizontal: theme.spacing.sm + 4,
    },
    md: {
      paddingVertical: theme.spacing.sm + 4,
      paddingHorizontal: theme.spacing.md,
    },
    lg: {
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
    },
  };

  const current = variantStyles[variant];

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        {
          backgroundColor: current.bg,
          borderColor: current.border,
          borderRadius: theme.borderRadius.md,
          opacity: isDisabled ? 0.5 : pressed ? 0.82 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={current.text} />
      ) : (
        <Text
          variant={size === 'sm' ? 'label' : 'button'}
          color={current.text}
          numberOfLines={1}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  fullWidth: {
    width: '100%',
  },
});
