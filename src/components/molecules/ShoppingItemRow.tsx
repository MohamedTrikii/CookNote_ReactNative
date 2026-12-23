import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import type { ShoppingItem } from '../../types';
import { formatQuantity } from '../../utils/scaleQuantity';
import { Text } from '../atoms/Text';

export interface ShoppingItemRowProps {
  item: ShoppingItem;
  onToggle: (itemId: ShoppingItem['id']) => void;
}

/** One line of the shopping list: a check box, the name and the quantity. */
export function ShoppingItemRow({
  item,
  onToggle,
}: ShoppingItemRowProps): React.JSX.Element {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.checked }}
      accessibilityLabel={item.name}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: theme.borderRadius.md,
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
          gap: theme.spacing.md,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.box,
          {
            borderColor: item.checked ? colors.success : colors.textMuted,
            backgroundColor: item.checked ? colors.success : colors.surface,
            borderRadius: theme.borderRadius.sm,
          },
        ]}
      >
        {item.checked ? (
          <Text variant="label" color="textInverse">
            ✓
          </Text>
        ) : null}
      </View>
      <Text
        style={[styles.name, item.checked && styles.checked]}
        color={item.checked ? 'textMuted' : 'text'}
        numberOfLines={2}
      >
        {item.name}
      </Text>
      <Text variant="bodySmall" color="textSecondary">
        {formatQuantity(item.quantity)} {item.unit}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  box: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    flex: 1,
  },
  checked: {
    textDecorationLine: 'line-through',
  },
});
