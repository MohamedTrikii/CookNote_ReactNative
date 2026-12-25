import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppLayout, Badge, Button, Text, type BadgeVariant } from '../components';
import { useTheme } from '../hooks/useTheme';
import type {
  DiscoverStackScreenProps,
  MyRecipesStackScreenProps,
} from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useIsFavorite, useToggleFavorite } from '../store/useFavoritesStore';
import { useRecipesStore } from '../store/useRecipesStore';
import { useAddFromRecipe } from '../store/useShoppingStore';
import type { Difficulty } from '../types';
import { formatQuantity, scaleIngredients } from '../utils/scaleQuantity';

type Props =
  | DiscoverStackScreenProps<'RecipeDetail'>
  | MyRecipesStackScreenProps<'RecipeDetail'>;

const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; variant: BadgeVariant }
> = {
  easy: { label: 'Facile', variant: 'success' },
  medium: { label: 'Moyen', variant: 'warning' },
  hard: { label: 'Difficile', variant: 'error' },
};

/**
 * Recipe detail screen (F5) with dynamic servings scaling, favorite toggle,
 * shopping list integration, and loading/error/empty states (F11).
 */
export function RecipeDetailScreen({
  route,
  navigation,
}: Props): React.JSX.Element {
  const { recipeId } = route.params;
  const { theme } = useTheme();
  const rootNavigation = useNavigation();
  const userId = useAuthStore(state => state.user?.id);

  const recipe = useRecipesStore(state =>
    state.getRecipeById(recipeId, userId),
  );
  const catalogCount = useRecipesStore(state => state.catalogRecipes.length);
  const loading = useRecipesStore(state => state.loading);
  const error = useRecipesStore(state => state.error);
  const fetchCatalog = useRecipesStore(state => state.fetchCatalog);
  const retry = useRecipesStore(state => state.retry);

  const isFavorite = useIsFavorite(recipeId);
  const toggleFavorite = useToggleFavorite();
  const addFromRecipe = useAddFromRecipe();

  const [servings, setServings] = useState<number>(recipe?.servings ?? 1);
  const [addedToShopping, setAddedToShopping] = useState(false);

  useEffect(() => {
    if (!recipe && catalogCount === 0 && !loading && !error) {
      fetchCatalog();
    }
  }, [catalogCount, error, fetchCatalog, loading, recipe]);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings);
      setAddedToShopping(false);
    }
  }, [recipe]);

  const scaledIngredients = useMemo(() => {
    if (!recipe) {
      return [];
    }
    return scaleIngredients(recipe.ingredients, recipe.servings, servings);
  }, [recipe, servings]);

  if (!recipe && loading) {
    return (
      <AppLayout
        header={{
          title: 'Recette',
          showBack: true,
          onBack: () => navigation.goBack(),
        }}
      >
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text
            variant="bodySmall"
            color="textSecondary"
            style={{ marginTop: theme.spacing.sm }}
          >
            Chargement de la recette...
          </Text>
        </View>
      </AppLayout>
    );
  }

  if (!recipe && error) {
    return (
      <AppLayout
        header={{
          title: 'Erreur',
          showBack: true,
          onBack: () => navigation.goBack(),
        }}
        padded
      >
        <View style={styles.centered}>
          <Text variant="h3" color="error" align="center">
            Impossible de charger la recette
          </Text>
          <Text
            variant="bodySmall"
            color="textSecondary"
            align="center"
            style={{
              marginTop: theme.spacing.xs,
              marginBottom: theme.spacing.md,
            }}
          >
            {error}
          </Text>
          <Button
            title="Réessayer"
            onPress={() => {
              retry();
            }}
          />
        </View>
      </AppLayout>
    );
  }

  if (!recipe) {
    return (
      <AppLayout
        header={{
          title: 'Recette introuvable',
          showBack: true,
          onBack: () => navigation.goBack(),
        }}
        padded
      >
        <View style={styles.centered}>
          <Text
            variant="body"
            color="textSecondary"
            align="center"
            style={{ marginBottom: theme.spacing.md }}
          >
            Cette recette n&apos;existe plus ou est introuvable.
          </Text>
          <Button
            title="Retour"
            variant="outline"
            onPress={() => navigation.goBack()}
          />
        </View>
      </AppLayout>
    );
  }

  const difficultyMeta = DIFFICULTY_META[recipe.difficulty];
  const totalTime = recipe.prepTime + recipe.cookTime;
  const isOwner = Boolean(userId && recipe.createdBy === userId);

  const handleAddToShopping = () => {
    addFromRecipe(recipe, servings);
    setAddedToShopping(true);
  };

  return (
    <AppLayout
      scrollable
      header={{
        title: recipe.title,
        showBack: true,
        onBack: () => navigation.goBack(),
        rightAction: (
          <Pressable
            onPress={() => toggleFavorite(recipe.id)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
            }
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderRadius: theme.borderRadius.full,
              },
            ]}
          >
            <Text variant="h3" color={isFavorite ? 'error' : 'textMuted'}>
              {isFavorite ? '♥' : '♡'}
            </Text>
          </Pressable>
        ),
      }}
    >
      <Image
        source={{ uri: recipe.imageUri }}
        style={[styles.heroImage, { backgroundColor: theme.colors.surfaceElevated }]}
        resizeMode="cover"
      />

      <View style={{ padding: theme.spacing.md, gap: theme.spacing.md }}>
        <View style={styles.badgesRow}>
          <Badge label={recipe.category} variant="primary" />
          <Badge
            label={difficultyMeta.label}
            variant={difficultyMeta.variant}
          />
          <Badge label={`⏱ ${totalTime} min`} variant="neutral" />
        </View>

        <Text variant="body" color="textSecondary">
          {recipe.description}
        </Text>

        <View
          style={[
            styles.metaCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.borderRadius.md,
              padding: theme.spacing.md,
            },
          ]}
        >
          <View style={styles.timeItem}>
            <Text variant="caption" color="textMuted">
              Préparation
            </Text>
            <Text variant="label">{recipe.prepTime} min</Text>
          </View>
          <View style={styles.timeItem}>
            <Text variant="caption" color="textMuted">
              Cuisson
            </Text>
            <Text variant="label">{recipe.cookTime} min</Text>
          </View>
          <View style={styles.timeItem}>
            <Text variant="caption" color="textMuted">
              Total
            </Text>
            <Text variant="label">{totalTime} min</Text>
          </View>
        </View>

        <View
          style={[
            styles.servingsRow,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.borderRadius.md,
              padding: theme.spacing.md,
            },
          ]}
        >
          <View>
            <Text variant="label">Portions</Text>
            <Text variant="caption" color="textSecondary">
              Quantités recalculées automatiquement
            </Text>
          </View>
          <View style={styles.stepper}>
            <Button
              title="-"
              size="sm"
              variant="outline"
              disabled={servings <= 1}
              onPress={() => {
                setServings(prev => Math.max(1, prev - 1));
                setAddedToShopping(false);
              }}
            />
            <Text variant="h3" style={styles.servingsCount}>
              {servings}
            </Text>
            <Button
              title="+"
              size="sm"
              variant="outline"
              onPress={() => {
                setServings(prev => prev + 1);
                setAddedToShopping(false);
              }}
            />
          </View>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <Text variant="h3">Ingrédients</Text>
          <View
            style={[
              styles.cardList,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.borderRadius.md,
                padding: theme.spacing.md,
                gap: theme.spacing.sm,
              },
            ]}
          >
            {scaledIngredients.map((ingredient, index) => (
              <View
                key={ingredient.id ?? `${ingredient.name}-${index}`}
                style={styles.ingredientRow}
              >
                <Text variant="body" style={styles.ingredientName}>
                  • {ingredient.name}
                </Text>
                <Text variant="label" color="primary">
                  {formatQuantity(ingredient.quantity)} {ingredient.unit}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Button
          title={
            addedToShopping
              ? 'Ajouté à la liste de courses ✓'
              : 'Ajouter à la liste de courses'
          }
          variant={addedToShopping ? 'secondary' : 'primary'}
          fullWidth
          onPress={handleAddToShopping}
        />

        <View style={{ gap: theme.spacing.sm }}>
          <Text variant="h3">Préparation</Text>
          {recipe.steps.map((step, index) => (
            <View
              key={`${recipe.id}-step-${index}`}
              style={[
                styles.stepCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.borderRadius.md,
                  padding: theme.spacing.md,
                  gap: theme.spacing.sm,
                },
              ]}
            >
              <View
                style={[
                  styles.stepNumber,
                  {
                    backgroundColor: theme.colors.primaryLight,
                    borderRadius: theme.borderRadius.full,
                  },
                ]}
              >
                <Text variant="label" color="primary">
                  {index + 1}
                </Text>
              </View>
              <Text variant="body" style={styles.stepText}>
                {step}
              </Text>
            </View>
          ))}
        </View>

        {isOwner ? (
          <Button
            title="Modifier cette recette"
            variant="outline"
            fullWidth
            onPress={() =>
              rootNavigation.navigate('App', {
                screen: 'MyRecipes',
                params: {
                  screen: 'RecipeForm',
                  params: { recipeId: recipe.id },
                },
              })
            }
          />
        ) : null}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImage: {
    width: '100%',
    height: 220,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderWidth: 1,
  },
  timeItem: {
    alignItems: 'center',
    gap: 2,
  },
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  servingsCount: {
    minWidth: 28,
    textAlign: 'center',
  },
  cardList: {
    borderWidth: 1,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ingredientName: {
    flex: 1,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
  },
  stepNumber: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
  },
});
