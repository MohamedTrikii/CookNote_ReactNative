import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Text } from '../atoms/Text';

export interface StatTileProps {
  label: string;
  value: string;
}

/** One statistic of the profile: a big value and its label. */
export function StatTile({ label, value }: StatTileProps): React.JSX.Element {
  const { theme } = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={`${label} : ${value}`}
      style={[
        styles.tile,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.borderRadius.md,
          padding: theme.spacing.md,
        },
      ]}
    >
      <Text variant="h2" color="primary">
        {value}
      </Text>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    alignItems: 'center',
    borderWidth: 1,
  },
});
