import React, { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  AppLayout,
  Badge,
  Button,
  RecipeCard,
  RecipeList,
  SearchBar,
  Text,
} from '../components';
import { useDebounce } from '../hooks/useDebounce';
import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/useAuthStore';
import { filterRecipeList, useRecipesStore } from '../store/useRecipesStore';
import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Recipe,
} from '../types';

export interface DiscoverScreenProps {
  /** Called when a user selects a recipe card. */
  onSelectRecipe?: (recipe: Recipe) => void;
  /** Optional favorite recipe IDs for heart indicator. */
  favoriteIds?: readonly string[];
  /** Optional favorite toggle callback. */
  onToggleFavorite?: (recipeId: string) => void;
  /** Opens the screen of the selected category. */
  onOpenCategory?: (category: Category) => void;
  /** Optional element on the right side of the header. */
  headerRight?: ReactNode;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Facile',
  medium: 'Moyen',
  hard: 'Difficile',
};

/**
 * Discover screen (F3) featuring a random recipe highlight, category & difficulty
 * filters, debounced search, and loading/empty/error/retry states (F11).
 */
export function DiscoverScreen({
  onSelectRecipe = () => {},
  favoriteIds = [],
  onToggleFavorite,
  onOpenCategory,
  headerRight,
}: DiscoverScreenProps): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.user?.id);

  const catalogRecipes = useRecipesStore(state => state.catalogRecipes);
  const customRecipes = useRecipesStore(state => state.customRecipes);
  const randomRecipe = useRecipesStore(state => state.randomRecipe);
  const randomLoading = useRecipesStore(state => state.randomLoading);
  const loading = useRecipesStore(state => state.loading);
  const error = useRecipesStore(state => state.error);
  const fetchCatalog = useRecipesStore(state => state.fetchCatalog);
  const fetchRandomRecipe = useRecipesStore(state => state.fetchRandomRecipe);
  const retry = useRecipesStore(state => state.retry);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    if (catalogRecipes.length === 0) {
      fetchCatalog();
    }
    if (!randomRecipe) {
      fetchRandomRecipe();
    }
  }, [catalogRecipes.length, fetchCatalog, fetchRandomRecipe, randomRecipe]);

  const filteredRecipes = useMemo(() => {
    const visibleCustom = userId
      ? customRecipes.filter(recipe => recipe.createdBy === userId)
      : [];
    return filterRecipeList([...visibleCustom, ...catalogRecipes], {
      query: debouncedQuery,
      category: selectedCategory,
      difficulty: selectedDifficulty,
    });
  }, [
    catalogRecipes,
    customRecipes,
    debouncedQuery,
    selectedCategory,
    selectedDifficulty,
    userId,
  ]);

  const hasActiveFilters =
    debouncedQuery.trim().length > 0 ||
    selectedCategory !== null ||
    selectedDifficulty !== null;

  const listHeader = useMemo(
    () => (
      <View style={{ gap: theme.spacing.md, marginBottom: theme.spacing.md }}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Rechercher une recette ou un ingrédient..."
        />

        <View style={{ gap: theme.spacing.xs }}>
          <Text variant="label" color="textSecondary">
            Catégories
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <Pressable onPress={() => setSelectedCategory(null)}>
              <Badge
                label="Toutes"
                variant={selectedCategory === null ? 'primary' : 'neutral'}
              />
            </Pressable>
            {CATEGORIES.map(category => (
              <Pressable
                key={category}
                onPress={() =>
                  setSelectedCategory(prev =>
                    prev === category ? null : category,
                  )
                }
              >
                <Badge
                  label={category}
                  variant={selectedCategory === category ? 'primary' : 'neutral'}
                />
              </Pressable>
            ))}
          </ScrollView>
          {selectedCategory && onOpenCategory ? (
            <Button
              title={`Ouvrir la catégorie ${selectedCategory}`}
              size="sm"
              variant="outline"
              onPress={() => onOpenCategory(selectedCategory)}
            />
          ) : null}
        </View>

        <View style={{ gap: theme.spacing.xs }}>
          <Text variant="label" color="textSecondary">
            Difficulté
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <Pressable onPress={() => setSelectedDifficulty(null)}>
              <Badge
                label="Toutes"
                variant={selectedDifficulty === null ? 'secondary' : 'neutral'}
              />
            </Pressable>
            {DIFFICULTIES.map(difficulty => (
              <Pressable
                key={difficulty}
                onPress={() =>
                  setSelectedDifficulty(prev =>
                    prev === difficulty ? null : difficulty,
                  )
                }
              >
                <Badge
                  label={DIFFICULTY_LABELS[difficulty]}
                  variant={
                    selectedDifficulty === difficulty ? 'secondary' : 'neutral'
                  }
                />
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {!hasActiveFilters && randomRecipe ? (
          <View style={{ gap: theme.spacing.sm }}>
            <View style={styles.sectionHeader}>
              <Text variant="h3">Recette aléatoire</Text>
              <Button
                title="Surprendre"
                size="sm"
                variant="outline"
                loading={randomLoading}
                onPress={() => {
                  fetchRandomRecipe();
                }}
              />
            </View>
            <RecipeCard
              recipe={randomRecipe}
              onPress={onSelectRecipe}
              isFavorite={favoriteIds.includes(randomRecipe.id)}
              onToggleFavorite={onToggleFavorite}
            />
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text variant="h3">
            {hasActiveFilters ? 'Résultats' : 'Toutes les recettes'}
          </Text>
          <Text variant="caption" color="textMuted">
            {filteredRecipes.length} recette
            {filteredRecipes.length > 1 ? 's' : ''}
          </Text>
        </View>
      </View>
    ),
    [
      favoriteIds,
      fetchRandomRecipe,
      filteredRecipes.length,
      hasActiveFilters,
      onOpenCategory,
      onSelectRecipe,
      onToggleFavorite,
      randomLoading,
      randomRecipe,
      searchQuery,
      selectedCategory,
      selectedDifficulty,
      theme.spacing.md,
      theme.spacing.sm,
      theme.spacing.xs,
    ],
  );

  return (
    <AppLayout
      header={{
        title: 'Découvrir',
        subtitle: 'Explorez le catalogue CookNote',
        rightAction: headerRight,
      }}
      keyboardAvoiding={false}
    >
      <RecipeList
        recipes={filteredRecipes}
        onSelectRecipe={onSelectRecipe}
        loading={loading}
        error={error}
        onRetry={() => {
          retry();
        }}
        emptyMessage={
          hasActiveFilters
            ? 'Aucune recette ne correspond à vos critères.'
            : 'Aucune recette disponible.'
        }
        favoriteIds={favoriteIds}
        onToggleFavorite={onToggleFavorite}
        ListHeaderComponent={listHeader}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
