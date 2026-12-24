import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import {
  AppLayout,
  Button,
  ProfileButton,
  RecipeCard,
  RecipeList,
  SegmentedControl,
  Text,
  type SegmentOption,
} from '../components';
import { useTheme } from '../hooks/useTheme';
import type { MyRecipesStackScreenProps } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useFavoriteIds, useToggleFavorite } from '../store/useFavoritesStore';
import { useRecipesStore } from '../store/useRecipesStore';
import type { Recipe } from '../types';

type Segment = 'favorites' | 'created';

function Separator(): React.JSX.Element {
  return <View style={styles.separator} />;
}

/** Favorites and recipes created by the user (F6 #53). */
export function MyRecipesScreen({
  navigation,
}: MyRecipesStackScreenProps<'MyRecipesList'>): React.JSX.Element {
  const { theme } = useTheme();
  const [segment, setSegment] = useState<Segment>('favorites');
  const userId = useAuthStore(state => state.user?.id);
  const {
    catalogRecipes,
    customRecipes,
    loading,
    error,
    fetchCatalog,
    retry,
    deleteRecipe,
  } = useRecipesStore(
    useShallow(state => ({
      catalogRecipes: state.catalogRecipes,
      customRecipes: state.customRecipes,
      loading: state.loading,
      error: state.error,
      fetchCatalog: state.fetchCatalog,
      retry: state.retry,
      deleteRecipe: state.deleteRecipe,
    })),
  );
  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();

  // Favorites can be catalog recipes: load the catalog if Discover did not.
  useEffect(() => {
    if (catalogRecipes.length === 0) {
      fetchCatalog();
    }
  }, [catalogRecipes.length, fetchCatalog]);

  const created = useMemo(
    () =>
      userId ? customRecipes.filter(recipe => recipe.createdBy === userId) : [],
    [customRecipes, userId],
  );

  const favorites = useMemo(() => {
    const visible = [...created, ...catalogRecipes];
    // Keeps the order of the favorites; a deleted recipe is skipped.
    return favoriteIds.flatMap(id => {
      const recipe = visible.find(item => item.id === id);
      return recipe ? [recipe] : [];
    });
  }, [favoriteIds, created, catalogRecipes]);

  const segments: SegmentOption<Segment>[] = [
    { value: 'favorites', label: `Favoris (${favorites.length})` },
    { value: 'created', label: `Créées par moi (${created.length})` },
  ];

  const openRecipe = (recipe: Recipe) =>
    navigation.navigate('RecipeDetail', { recipeId: recipe.id });

  const confirmDelete = (recipe: Recipe) =>
    Alert.alert(
      'Supprimer la recette ?',
      `« ${recipe.title} » sera supprimée définitivement.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            if (userId) {
              deleteRecipe(recipe.id, userId);
            }
          },
        },
      ],
    );

  return (
    <AppLayout
      header={{
        title: 'Mes recettes',
        rightAction: (
          <ProfileButton onPress={() => navigation.navigate('Profile')} />
        ),
      }}
    >
      <View
        style={{
          gap: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
          paddingTop: theme.spacing.md,
        }}
      >
        <Button
          title="Nouvelle recette"
          onPress={() => navigation.navigate('RecipeForm')}
        />
        <SegmentedControl
          options={segments}
          value={segment}
          onChange={setSegment}
        />
      </View>

      {segment === 'favorites' ? (
        <RecipeList
          recipes={favorites}
          onSelectRecipe={openRecipe}
          loading={loading && favoriteIds.length > 0}
          error={favoriteIds.length > 0 ? error : null}
          onRetry={retry}
          favoriteIds={favoriteIds}
          onToggleFavorite={toggleFavorite}
          emptyMessage="Aucun favori pour l'instant. Touchez le cœur d'une recette pour l'ajouter ici."
        />
      ) : (
        <FlatList
          data={created}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={{ gap: theme.spacing.sm }}>
              <RecipeCard
                recipe={item}
                onPress={openRecipe}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={toggleFavorite}
              />
              <View style={[styles.actions, { gap: theme.spacing.sm }]}>
                <Button
                  title="Modifier"
                  variant="outline"
                  size="sm"
                  style={styles.action}
                  onPress={() =>
                    navigation.navigate('RecipeForm', { recipeId: item.id })
                  }
                />
                <Button
                  title="Supprimer"
                  variant="danger"
                  size="sm"
                  style={styles.action}
                  onPress={() => confirmDelete(item)}
                />
              </View>
            </View>
          )}
          ItemSeparatorComponent={Separator}
          ListEmptyComponent={
            <Text
              color="textSecondary"
              align="center"
              style={{ marginTop: theme.spacing.xl }}
            >
              Vous n'avez pas encore créé de recette. Touchez « Nouvelle recette
              » pour commencer.
            </Text>
          }
          contentContainerStyle={{ padding: theme.spacing.md }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
  },
  action: {
    flex: 1,
  },
  separator: {
    height: 24,
  },
});
