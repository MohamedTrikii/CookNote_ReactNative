import React from 'react';
import {
  Text as RNText,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import type { ThemeColors, TypographyVariant } from '../../theme';

export interface TextProps extends RNTextProps {
  /** Typography scale variant from theme. Defaults to `'body'`. */
  variant?: TypographyVariant;
  /** Semantic color key from `theme.colors` or a custom hex/rgb string. */
  color?: keyof ThemeColors | (string & {});
  /** Horizontal text alignment. */
  align?: TextStyle['textAlign'];
}

/**
 * Themed text atom using CookNote's typography scale and color tokens.
 */
export function Text({
  variant = 'body',
  color,
  align,
  style,
  children,
  ...rest
}: TextProps): React.JSX.Element {
  const { theme } = useTheme();

  const resolvedColor = color
    ? color in theme.colors
      ? theme.colors[color as keyof ThemeColors]
      : color
    : theme.colors.text;

  return (
    <RNText
      style={[
        theme.typography[variant],
        { color: resolvedColor },
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
