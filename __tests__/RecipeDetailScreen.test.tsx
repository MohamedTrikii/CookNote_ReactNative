import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Button, Text } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import { configureRecipeRepository } from '../src/repositories';
import { RecipeDetailScreen } from '../src/screens/RecipeDetailScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useFavoritesStore } from '../src/store/useFavoritesStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import { useShoppingStore } from '../src/store/useShoppingStore';
import type { Recipe } from '../src/types';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
}));

const sampleRecipe: Recipe = {
  id: 'rec-test-1',
  title: 'Pâtes au Pesto',
  description: 'Des pâtes savoureuses au basilic frais et pignons.',
  category: 'Plat',
  difficulty: 'easy',
  prepTime: 10,
  cookTime: 12,
  servings: 2,
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Pesto', quantity: 80, unit: 'g' },
  ],
  steps: ['Cuire les pâtes.', 'Mélanger avec le pesto.'],
  imageUri: 'https://example.com/pesto.jpg',
};

describe('RecipeDetailScreen (F5, F11)', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;
  const mockGoBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    configureRecipeRepository({ delayMs: 0, beforeRequest: undefined });
    useAuthStore.setState({
      user: {
        id: 'user-1',
        name: 'Sami',
        email: 'sami@example.com',
        createdAt: '2026-12-20T00:00:00.000Z',
      },
    });
    useFavoritesStore.setState({ byUser: {} });
    useShoppingStore.setState({ byUser: {} });
    useRecipesStore.setState({
      catalogRecipes: [sampleRecipe],
      customRecipes: [],
      loading: false,
      error: null,
    });
  });

  afterEach(async () => {
    if (renderer) {
      await act(async () => renderer.unmount());
    }
  });

  async function renderDetail(recipeId: string) {
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <ThemeProvider initialMode="light">
            <RecipeDetailScreen
              route={{
                key: 'RecipeDetail-1',
                name: 'RecipeDetail',
                params: { recipeId },
              }}
              navigation={{ goBack: mockGoBack } as never}
            />
          </ThemeProvider>
        </SafeAreaProvider>,
      );
    });
  }

  it('scales ingredient quantities when servings change and adds to shopping list', async () => {
    await renderDetail(sampleRecipe.id);

    const plusButton = renderer.root
      .findAllByType(Button)
      .find(b => b.props.title === '+');
    expect(plusButton).toBeDefined();

    await act(async () => {
      plusButton?.props.onPress();
    });

    const texts = renderer.root
      .findAllByType(Text)
      .map(t => String(t.props.children));
    expect(texts.some(text => text.includes('300'))).toBe(true);

    const addButton = renderer.root
      .findAllByType(Button)
      .find(b => b.props.title === 'Ajouter à la liste de courses');
    expect(addButton).toBeDefined();

    await act(async () => {
      addButton?.props.onPress();
    });

    const shoppingItems = useShoppingStore.getState().byUser['user-1'] ?? [];
    expect(shoppingItems).toHaveLength(2);
    expect(shoppingItems[0]?.quantity).toBe(300);
  });

  it('renders not-found fallback for an unknown recipe id', async () => {
    await renderDetail('unknown-id');

    const backButton = renderer.root
      .findAllByType(Button)
      .find(b => b.props.title === 'Retour');
    expect(backButton).toBeDefined();

    await act(async () => {
      backButton?.props.onPress();
    });
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });
});
