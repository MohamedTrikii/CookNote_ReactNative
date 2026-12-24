import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import type { JournalEntry } from '../../types';
import { formatDate } from '../../utils/journalValidation';
import { Text } from '../atoms/Text';
import { RatingStars } from './RatingStars';

export interface JournalEntryCardProps {
  entry: JournalEntry;
  onPress: (entry: JournalEntry) => void;
}

/** One line of the journal: photo, recipe, date and rating. */
export function JournalEntryCard({
  entry,
  onPress,
}: JournalEntryCardProps): React.JSX.Element {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={() => onPress(entry)}
      accessibilityRole="button"
      accessibilityLabel={entry.recipeTitle}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.borderRadius.lg,
          padding: theme.spacing.sm,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <Image
        source={{ uri: entry.photoUri }}
        style={[
          styles.photo,
          {
            borderRadius: theme.borderRadius.md,
            backgroundColor: theme.colors.surfaceElevated,
          },
        ]}
      />
      <View style={[styles.info, { gap: theme.spacing.xs }]}>
        <Text variant="label" numberOfLines={1}>
          {entry.recipeTitle}
        </Text>
        <Text variant="caption" color="textSecondary">
          {formatDate(entry.date)}
        </Text>
        <RatingStars rating={entry.rating} size="sm" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  photo: {
    width: 64,
    height: 64,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
});
