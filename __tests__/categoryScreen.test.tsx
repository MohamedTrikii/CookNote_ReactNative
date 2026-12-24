import React from 'react';
import { ActivityIndicator } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, RecipeCard } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import type { DiscoverStackParamList } from '../src/navigation/types';
import {
  configureRecipeRepository,
  recipeRepository,
} from '../src/repositories';
import { CategoryScreen } from '../src/screens/CategoryScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import type { Recipe } from '../src/types';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const Stack = createNativeStackNavigator<DiscoverStackParamList>();
const Empty = () => null;

const resetStore = () =>
  useRecipesStore.setState({
    customRecipes: [],
    category: null,
    categoryRecipes: [],
    categoryStatus: 'idle',
    categoryError: null,
  });

let renderer: ReactTestRenderer.ReactTestRenderer;

async function renderCategory(
  category: DiscoverStackParamList['Category']['category'],
) {
  await act(async () => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider>
        <ThemeProvider>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen
                name="Category"
                component={CategoryScreen}
                initialParams={{ category }}
              />
              <Stack.Screen name="RecipeDetail" component={Empty} />
            </Stack.Navigator>
          </NavigationContainer>
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
}

const texts = () =>
  renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(node => node.props.children)
    .flat()
    .join(' ');

describe('CategoryScreen (F4)', () => {
  beforeEach(() => {
    configureRecipeRepository({ delayMs: 0, beforeRequest: undefined });
    useAuthStore.setState({ user: null });
    resetStore();
  });

  afterEach(async () => {
    await act(async () => renderer?.unmount());
  });

  it('store: fetchByCategory goes loading -> success with getByCategory', async () => {
    const promise = useRecipesStore.getState().fetchByCategory('Dessert');
    expect(useRecipesStore.getState().categoryStatus).toBe('loading');
    await promise;

    const state = useRecipesStore.getState();
    expect(state.categoryStatus).toBe('success');
    expect(state.categoryRecipes.length).toBeGreaterThan(0);
    expect(state.categoryRecipes.every(r => r.category === 'Dessert')).toBe(
      true,
    );
  });

  it('store: an old answer does not replace the newer category', async () => {
    configureRecipeRepository({ delayMs: 30 });
    const first = useRecipesStore.getState().fetchByCategory('Dessert');
    configureRecipeRepository({ delayMs: 0 });
    await useRecipesStore.getState().fetchByCategory('Plat');
    await first;

    const state = useRecipesStore.getState();
    expect(state.category).toBe('Plat');
    expect(state.categoryRecipes.every(r => r.category === 'Plat')).toBe(true);
  });

  it('shows a spinner, then the recipes of the category', async () => {
    configureRecipeRepository({ delayMs: 20 });
    await renderCategory('Dessert');
    expect(renderer.root.findAllByType(ActivityIndicator).length).toBe(1);

    await act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 40));
    });
    const cards = renderer.root.findAllByType(RecipeCard);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.every(card => card.props.recipe.category === 'Dessert')).toBe(
      true,
    );
  });

  it('shows the error with a retry button that reloads', async () => {
    configureRecipeRepository({
      beforeRequest: () => {
        throw new Error('Erreur simulée');
      },
    });
    await renderCategory('Dessert');
    expect(texts()).toContain('Erreur simulée');
    expect(renderer.root.findAllByType(RecipeCard).length).toBe(0);

    configureRecipeRepository({ beforeRequest: undefined });
    const retry = renderer.root
      .findAllByType(Button)
      .find(button => button.props.title === 'Réessayer');
    await act(async () => retry?.props.onPress());

    expect(useRecipesStore.getState().categoryStatus).toBe('success');
    expect(renderer.root.findAllByType(RecipeCard).length).toBeGreaterThan(0);
  });

  it('shows the empty message when the category has no recipe', async () => {
    const spy = jest
      .spyOn(recipeRepository, 'getByCategory')
      .mockResolvedValue([]);
    await renderCategory('Dessert');
    expect(texts()).toContain(
      "Aucune recette dans cette catégorie pour l'instant.",
    );
    spy.mockRestore();
  });

  it('adds my own recipes of the category before the catalog', async () => {
    const mine: Recipe = {
      id: 'mine-1',
      title: 'Mon fondant',
      description: 'Fondant au chocolat maison.',
      category: 'Dessert',
      difficulty: 'easy',
      prepTime: 10,
      cookTime: 20,
      servings: 4,
      ingredients: [{ name: 'Chocolat', quantity: 200, unit: 'g' }],
      steps: ['Faire fondre le chocolat.'],
      imageUri: 'https://example.com/fondant.jpg',
      createdBy: 'user-1',
      createdAt: '2026-12-20T00:00:00.000Z',
      updatedAt: '2026-12-20T00:00:00.000Z',
    };
    useAuthStore.setState({
      user: {
        id: 'user-1',
        name: 'Sami',
        email: 'sami@example.com',
        createdAt: '2026-12-20T00:00:00.000Z',
      },
    });
    useRecipesStore.setState({ customRecipes: [mine] });

    await renderCategory('Dessert');
    const cards = renderer.root.findAllByType(RecipeCard);
    expect(cards[0]?.props.recipe.id).toBe('mine-1');
    expect(cards.length).toBeGreaterThan(1);
  });
});
