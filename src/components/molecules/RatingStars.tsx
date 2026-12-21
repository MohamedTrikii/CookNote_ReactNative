import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from '../atoms/Text';

export type RatingStarsSize = 'sm' | 'md' | 'lg';

export interface RatingStarsProps {
  /** Current rating value (e.g. 0 to 5). */
  rating: number;
  /** Maximum number of stars. Defaults to `5`. */
  maxStars?: number;
  /** Star icon size preset. Defaults to `'md'`. */
  size?: RatingStarsSize;
  /** If provided, stars become interactive and call this handler on press. */
  onChange?: (nextRating: number) => void;
  /** Optional container style override. */
  style?: StyleProp<ViewStyle>;
}

const FONT_SIZES: Record<RatingStarsSize, number> = {
  sm: 14,
  md: 20,
  lg: 28,
};

/**
 * Star rating molecule supporting both read-only display and interactive selection.
 */
export function RatingStars({
  rating,
  maxStars = 5,
  size = 'md',
  onChange,
  style,
}: RatingStarsProps): React.JSX.Element {
  const { theme } = useTheme();
  const fontSize = FONT_SIZES[size];

  return (
    <View style={[styles.row, { gap: theme.spacing.xs }, style]}>
      {Array.from({ length: maxStars }, (_, index) => {
        const starValue = index + 1;
        const filled = starValue <= Math.round(rating);
        const color = filled ? theme.colors.star : theme.colors.border;

        if (onChange) {
          return (
            <Pressable
              key={starValue}
              onPress={() => onChange(starValue)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`${starValue} étoile${starValue > 1 ? 's' : ''}`}
            >
              <Text style={{ fontSize, lineHeight: fontSize + 4 }} color={color}>
                ★
              </Text>
            </Pressable>
          );
        }

        return (
          <Text
            key={starValue}
            style={{ fontSize, lineHeight: fontSize + 4 }}
            color={color}
          >
            ★
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
