import React, { type ReactNode } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from './Text';

export interface InputProps extends TextInputProps {
  /** Optional field label rendered above the input. */
  label?: string;
  /** Validation error message rendered below the input. */
  error?: string;
  /** Optional helper text rendered when there is no error. */
  helperText?: string;
  /** Optional element rendered on the right inside the input box. */
  rightElement?: ReactNode;
  /** Style override for the outer wrapper. */
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Themed text input atom with label, error state, and optional right adornment.
 */
export function Input({
  label,
  error,
  helperText,
  rightElement,
  containerStyle,
  style,
  multiline = false,
  editable = true,
  ...rest
}: InputProps): React.JSX.Element {
  const { theme } = useTheme();

  const borderColor = error ? theme.colors.error : theme.colors.border;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text
          variant="label"
          color="text"
          style={{ marginBottom: theme.spacing.xs }}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: editable
              ? theme.colors.surface
              : theme.colors.surfaceElevated,
            borderColor,
            borderRadius: theme.borderRadius.md,
            paddingHorizontal: theme.spacing.md,
          },
          multiline && styles.multilineWrapper,
        ]}
      >
        <TextInput
          editable={editable}
          multiline={multiline}
          placeholderTextColor={theme.colors.textMuted}
          style={[
            styles.input,
            theme.typography.body,
            {
              color: theme.colors.text,
              paddingVertical: theme.spacing.sm + 2,
            },
            multiline && styles.multilineInput,
            style,
          ]}
          {...rest}
        />
        {rightElement ? (
          <View style={styles.rightElement}>{rightElement}</View>
        ) : null}
      </View>

      {error ? (
        <Text
          variant="caption"
          color="error"
          style={{ marginTop: theme.spacing.xs }}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text
          variant="caption"
          color="textSecondary"
          style={{ marginTop: theme.spacing.xs }}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    minHeight: 96,
  },
  input: {
    flex: 1,
  },
  multilineInput: {
    textAlignVertical: 'top',
    minHeight: 88,
  },
  rightElement: {
    marginLeft: 8,
  },
});
