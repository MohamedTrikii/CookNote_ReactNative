import React from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from '../atoms/Text';

export interface SearchBarProps {
  /** Current search query string. */
  value: string;
  /** Called whenever the user edits the query. */
  onChangeText: (text: string) => void;
  /** Placeholder text shown when empty. */
  placeholder?: string;
  /** Optional callback when the clear button is pressed. Defaults to `onChangeText('')`. */
  onClear?: () => void;
  /** Optional container style override. */
  style?: StyleProp<ViewStyle>;
  /** Accessibility/test identifier. */
  testID?: string;
}

/**
 * Search bar molecule with leading search indicator and clear action.
 */
export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher une recette...',
  onClear,
  style,
  testID,
}: SearchBarProps): React.JSX.Element {
  const { theme } = useTheme();

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChangeText('');
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.borderRadius.full,
          paddingHorizontal: theme.spacing.md,
        },
        style,
      ]}
    >
      <Text
        variant="body"
        color="textMuted"
        style={{ marginRight: theme.spacing.sm }}
      >
        ⌕
      </Text>
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          theme.typography.body,
          {
            color: theme.colors.text,
            paddingVertical: theme.spacing.sm + 2,
          },
        ]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={handleClear}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Effacer la recherche"
          style={({ pressed }) => [
            styles.clearButton,
            {
              backgroundColor: theme.colors.surfaceElevated,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Text variant="caption" color="textSecondary">
            ✕
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  input: {
    flex: 1,
  },
  clearButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});
