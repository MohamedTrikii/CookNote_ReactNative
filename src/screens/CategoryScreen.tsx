import React, { useMemo } from 'react';
import { AppLayout, RecipeList } from '../components';
import type { DiscoverStackScreenProps } from '../navigation/types';
import { filterRecipeList, useRecipesStore } from '../store/useRecipesStore';

/** Simple list of one category, completed with F4 (#51). */
export function CategoryScreen({
  route,
  navigation,
}: DiscoverStackScreenProps<'Category'>): React.JSX.Element {
  const { category } = route.params;
  const catalogRecipes = useRecipesStore(state => state.catalogRecipes);
  const recipes = useMemo(
    () => filterRecipeList(catalogRecipes, { category }),
    [catalogRecipes, category],
  );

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
        onSelectRecipe={recipe =>
          navigation.navigate('RecipeDetail', { recipeId: recipe.id })
        }
      />
    </AppLayout>
  );
}
