import React from 'react';
import { AppLayout, Button } from '../components';
import type { MyRecipesStackScreenProps } from '../navigation/types';
import { useRecipesStore } from '../store/useRecipesStore';

/** Placeholder: the form comes with F7 (#54). */
export function RecipeFormScreen({
  route,
  navigation,
}: MyRecipesStackScreenProps<'RecipeForm'>): React.JSX.Element {
  // Until the form can save, a catalog recipe is used to open the detail
  const sampleId = useRecipesStore(state => state.catalogRecipes[0]?.id);

  return (
    <AppLayout
      header={{
        title: route.params?.recipeId
          ? 'Modifier la recette'
          : 'Nouvelle recette',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      padded
    >
      <Button
        title="Voir le détail"
        disabled={!sampleId}
        onPress={() => {
          if (sampleId) {
            // The detail replaces the form, so back returns to the list
            navigation.replace('RecipeDetail', { recipeId: sampleId });
          }
        }}
      />
    </AppLayout>
  );
}
