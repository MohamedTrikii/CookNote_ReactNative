import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import type { Difficulty, Recipe } from '../../types';
import { Badge, type BadgeVariant } from '../atoms/Badge';
import { Text } from '../atoms/Text';

export interface RecipeCardProps {
  /** Recipe data to render. */
  recipe: Recipe;
  /** Called when the user taps the card. */
  onPress: (recipe: Recipe) => void;
  /** Whether the recipe is currently in the user's favorites. */
  isFavorite?: boolean;
  /** Optional favorite toggle callback. When provided, renders a heart button. */
  onToggleFavorite?: (recipeId: string) => void;
  /** Optional container style override. */
  style?: StyleProp<ViewStyle>;
}

const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; variant: BadgeVariant }
> = {
  easy: { label: 'Facile', variant: 'success' },
  medium: { label: 'Moyen', variant: 'warning' },
  hard: { label: 'Difficile', variant: 'error' },
};

/**
 * Recipe preview card molecule showing image, category, difficulty, and duration.
 */
export function RecipeCard({
  recipe,
  onPress,
  isFavorite = false,
  onToggleFavorite,
  style,
}: RecipeCardProps): React.JSX.Element {
  const { theme } = useTheme();
  const totalMinutes = recipe.prepTime + recipe.cookTime;
  const difficultyMeta = DIFFICULTY_META[recipe.difficulty];

  return (
    <Pressable
      onPress={() => onPress(recipe)}
      accessibilityRole="button"
      accessibilityLabel={recipe.title}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.borderRadius.lg,
          opacity: pressed ? 0.9 : 1,
        },
        style,
      ]}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: recipe.imageUri }}
          style={[
            styles.image,
            { backgroundColor: theme.colors.surfaceElevated },
          ]}
          resizeMode="cover"
        />
        {onToggleFavorite ? (
          <Pressable
            onPress={() => onToggleFavorite(recipe.id)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
            }
            style={[
              styles.favoriteButton,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.borderRadius.full,
              },
            ]}
          >
            <Text
              variant="body"
              color={isFavorite ? 'error' : 'textMuted'}
            >
              {isFavorite ? '♥' : '♡'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={{ padding: theme.spacing.md, gap: theme.spacing.xs }}>
        <View style={styles.badgesRow}>
          <Badge label={recipe.category} variant="primary" size="sm" />
          <Badge
            label={difficultyMeta.label}
            variant={difficultyMeta.variant}
            size="sm"
          />
        </View>

        <Text variant="h3" numberOfLines={1}>
          {recipe.title}
        </Text>

        <Text variant="bodySmall" color="textSecondary" numberOfLines={2}>
          {recipe.description}
        </Text>

        <View style={[styles.metaRow, { marginTop: theme.spacing.xs }]}>
          <Text variant="caption" color="textMuted">
            ⏱ {totalMinutes} min
          </Text>
          <Text variant="caption" color="textMuted">
            • {recipe.servings} pers.
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 160,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
