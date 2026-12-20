import React from 'react';
import { AppLayout, Text } from '../components';
import type {
  DiscoverStackScreenProps,
  MyRecipesStackScreenProps,
} from '../navigation/types';
import { useRecipesStore } from '../store/useRecipesStore';

type Props =
  | DiscoverStackScreenProps<'RecipeDetail'>
  | MyRecipesStackScreenProps<'RecipeDetail'>;

/** Placeholder shared by two tabs: the full detail comes with F5 (#52). */
export function RecipeDetailScreen({
  route,
  navigation,
}: Props): React.JSX.Element {
  const { recipeId } = route.params;
  const recipe = useRecipesStore(state => state.getRecipeById(recipeId));

  return (
    <AppLayout
      header={{
        title: recipe?.title ?? 'Recette introuvable',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      padded
    >
      <Text color="textSecondary">{recipe?.description}</Text>
    </AppLayout>
  );
}
