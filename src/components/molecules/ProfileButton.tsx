import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from '../atoms/Text';

export interface ProfileButtonProps {
  /** Called when the user taps the button. */
  onPress: () => void;
}

/** Round button for the right side of the header, opens the profile. */
export function ProfileButton({
  onPress,
}: ProfileButtonProps): React.JSX.Element {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Profil"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.colors.surfaceElevated,
          borderRadius: theme.borderRadius.full,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text variant="body">👤</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
