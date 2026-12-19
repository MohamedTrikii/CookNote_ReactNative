import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  type ListRenderItemInfo,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import type { Recipe } from '../../types';
import { Button } from '../atoms/Button';
import { Text } from '../atoms/Text';
import { RecipeCard } from '../molecules/RecipeCard';

export interface RecipeListProps {
  /** Array of recipes to display. */
  recipes: Recipe[];
  /** Callback when a recipe card is pressed. */
  onSelectRecipe: (recipe: Recipe) => void;
  /** Displays a loading indicator when true. */
  loading?: boolean;
  /** Error message to display when fetching fails. */
  error?: string | null;
  /** Callback for the retry button shown in error state. */
  onRetry?: () => void;
  /** Message displayed when `recipes` is empty. */
  emptyMessage?: string;
  /** Set or array of favorited recipe IDs. */
  favoriteIds?: readonly string[];
  /** Optional favorite toggle handler forwarded to `RecipeCard`. */
  onToggleFavorite?: (recipeId: string) => void;
  /** Optional header element rendered above the list. */
  ListHeaderComponent?: React.JSX.Element | null;
  /** Optional content container style override. */
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/**
 * Recipe list organism handling loading, error/retry, and empty states.
 */
export function RecipeList({
  recipes,
  onSelectRecipe,
  loading = false,
  error = null,
  onRetry,
  emptyMessage = 'Aucune recette trouvée.',
  favoriteIds = [],
  onToggleFavorite,
  ListHeaderComponent,
  contentContainerStyle,
}: RecipeListProps): React.JSX.Element {
  const { theme } = useTheme();

  if (loading && recipes.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text
          variant="bodySmall"
          color="textSecondary"
          style={{ marginTop: theme.spacing.sm }}
        >
          Chargement des recettes...
        </Text>
      </View>
    );
  }

  if (error && recipes.length === 0) {
    return (
      <View style={[styles.centered, { padding: theme.spacing.lg }]}>
        <Text variant="h3" align="center" color="error">
          Oups, une erreur est survenue
        </Text>
        <Text
          variant="bodySmall"
          color="textSecondary"
          align="center"
          style={{ marginTop: theme.spacing.xs, marginBottom: theme.spacing.md }}
        >
          {error}
        </Text>
        {onRetry ? (
          <Button title="Réessayer" onPress={onRetry} variant="primary" />
        ) : null}
      </View>
    );
  }

  const renderItem = ({ item }: ListRenderItemInfo<Recipe>) => (
    <RecipeCard
      recipe={item}
      onPress={onSelectRecipe}
      isFavorite={favoriteIds.includes(item.id)}
      onToggleFavorite={onToggleFavorite}
    />
  );

  return (
    <FlatList
      data={recipes}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      ListHeaderComponent={ListHeaderComponent ?? undefined}
      ListEmptyComponent={
        <View style={[styles.centered, { padding: theme.spacing.xl }]}>
          <Text variant="body" color="textSecondary" align="center">
            {emptyMessage}
          </Text>
        </View>
      }
      ItemSeparatorComponent={ListSeparator}
      contentContainerStyle={[
        { padding: theme.spacing.md },
        recipes.length === 0 && styles.emptyListContainer,
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
    />
  );
}

function ListSeparator(): React.JSX.Element {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  separator: {
    height: 16,
  },
});
