import React from 'react';
import { AppLayout, Button, ProfileButton } from '../components';
import type { MyRecipesStackScreenProps } from '../navigation/types';

/** Placeholder: the favorites and created recipes come with F6 (#53). */
export function MyRecipesScreen({
  navigation,
}: MyRecipesStackScreenProps<'MyRecipesList'>): React.JSX.Element {
  return (
    <AppLayout
      header={{
        title: 'Mes recettes',
        rightAction: (
          <ProfileButton onPress={() => navigation.navigate('Profile')} />
        ),
      }}
      padded
    >
      <Button
        title="Nouvelle recette"
        onPress={() => navigation.navigate('RecipeForm')}
      />
    </AppLayout>
  );
}
