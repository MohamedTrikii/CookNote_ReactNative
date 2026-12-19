import React, { type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from '../atoms/Text';

export interface HeaderProps {
  /** Main header title. */
  title: string;
  /** Optional subtitle displayed below the title. */
  subtitle?: string;
  /** Renders a back button on the left when true. */
  showBack?: boolean;
  /** Callback fired when the back button is pressed. */
  onBack?: () => void;
  /** Optional action element rendered on the right side of the header. */
  rightAction?: ReactNode;
  /** Optional container style override. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Top screen header organism with optional back navigation and right action slot.
 */
export function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightAction,
  style,
}: HeaderProps): React.JSX.Element {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          borderBottomColor: theme.colors.border,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm + 4,
        },
        style,
      ]}
    >
      <View style={styles.leftGroup}>
        {showBack && onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderRadius: theme.borderRadius.full,
                marginRight: theme.spacing.sm + 4,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text variant="h3" color="text">
              ←
            </Text>
          </Pressable>
        ) : null}

        <View style={styles.titleBlock}>
          <Text variant="h2" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="caption" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {rightAction ? <View style={styles.rightSlot}>{rightAction}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  rightSlot: {
    marginLeft: 12,
  },
});
