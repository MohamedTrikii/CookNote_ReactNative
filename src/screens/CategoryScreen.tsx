import React, { useEffect, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { AppLayout, RecipeList } from '../components';
import type { DiscoverStackScreenProps } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useFavoriteIds, useToggleFavorite } from '../store/useFavoritesStore';
import { useRecipesStore } from '../store/useRecipesStore';

/** Recipes of one category, loaded with `getByCategory` via the store (F4 #51). */
export function CategoryScreen({
  route,
  navigation,
}: DiscoverStackScreenProps<'Category'>): React.JSX.Element {
  const { category } = route.params;
  const userId = useAuthStore(state => state.user?.id);
  const {
    loadedCategory,
    categoryRecipes,
    categoryStatus,
    categoryError,
    customRecipes,
    fetchByCategory,
  } = useRecipesStore(
    useShallow(state => ({
      loadedCategory: state.category,
      categoryRecipes: state.categoryRecipes,
      categoryStatus: state.categoryStatus,
      categoryError: state.categoryError,
      customRecipes: state.customRecipes,
      fetchByCategory: state.fetchByCategory,
    })),
  );
  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();

  useEffect(() => {
    fetchByCategory(category);
  }, [category, fetchByCategory]);

  // My own recipes of this category first, then the catalog ones.
  const recipes = useMemo(() => {
    const mine = userId
      ? customRecipes.filter(
          recipe => recipe.createdBy === userId && recipe.category === category,
        )
      : [];
    const catalog = loadedCategory === category ? categoryRecipes : [];
    return [...mine, ...catalog];
  }, [userId, customRecipes, category, loadedCategory, categoryRecipes]);

  const isCurrent = loadedCategory === category;

  return (
    <AppLayout
      header={{
        title: category,
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
    >
      <RecipeList
        recipes={recipes}
        loading={!isCurrent || categoryStatus === 'loading'}
        error={isCurrent && categoryStatus === 'error' ? categoryError : null}
        onRetry={() => fetchByCategory(category)}
        emptyMessage="Aucune recette dans cette catégorie pour l'instant."
        favoriteIds={favoriteIds}
        onToggleFavorite={toggleFavorite}
        onSelectRecipe={recipe =>
          navigation.navigate('RecipeDetail', { recipeId: recipe.id })
        }
      />
    </AppLayout>
  );
}
