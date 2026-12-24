import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Badge, Button, RecipeList, SearchBar } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import { configureRecipeRepository } from '../src/repositories';
import { DiscoverScreen } from '../src/screens/DiscoverScreen';
import { useRecipesStore } from '../src/store/useRecipesStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

describe('DiscoverScreen (F3, F11)', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  beforeEach(() => {
    jest.useFakeTimers();
    configureRecipeRepository({ delayMs: 0, beforeRequest: undefined });
    useRecipesStore.setState({
      catalogRecipes: [],
      customRecipes: [],
      randomRecipe: null,
      randomLoading: false,
      loading: false,
      error: null,
    });
  });

  afterEach(async () => {
    if (renderer) {
      await act(async () => renderer.unmount());
    }
    jest.useRealTimers();
  });

  async function renderScreen(
    onSelectRecipe = jest.fn(),
  ): Promise<jest.Mock> {
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <ThemeProvider initialMode="light">
            <DiscoverScreen onSelectRecipe={onSelectRecipe} />
          </ThemeProvider>
        </SafeAreaProvider>,
      );
    });
    return onSelectRecipe;
  }

  it('loads catalog recipes and displays random recipe highlight', async () => {
    await renderScreen();

    const list = renderer.root.findByType(RecipeList);
    expect(list.props.recipes.length).toBeGreaterThanOrEqual(20);
    expect(useRecipesStore.getState().randomRecipe).not.toBeNull();
  });

  it('filters recipes by category and debounced search query', async () => {
    await renderScreen();

    const dessertBadge = renderer.root
      .findAllByType(Badge)
      .find(b => b.props.label === 'Dessert');

    let pressableNode = dessertBadge?.parent ?? null;
    while (pressableNode && typeof pressableNode.props.onPress !== 'function') {
      pressableNode = pressableNode.parent;
    }

    expect(pressableNode).toBeDefined();
    await act(async () => {
      pressableNode?.props.onPress();
    });

    let list = renderer.root.findByType(RecipeList);
    expect(list.props.recipes.length).toBeGreaterThan(0);
    expect(
      list.props.recipes.every(
        (r: { category: string }) => r.category === 'Dessert',
      ),
    ).toBe(true);

    const searchBar = renderer.root.findByType(SearchBar);
    await act(async () => {
      searchBar.props.onChangeText('tiramisu');
      jest.advanceTimersByTime(350);
    });

    list = renderer.root.findByType(RecipeList);
    expect(list.props.recipes.length).toBeGreaterThan(0);
    expect(
      list.props.recipes.some((r: { title: string }) =>
        r.title.toLowerCase().includes('tiramisu'),
      ),
    ).toBe(true);
  });

  it('handles error state and recovers on retry', async () => {
    configureRecipeRepository({
      beforeRequest: () => {
        throw new Error('Erreur réseau simulée');
      },
    });

    await renderScreen();
    expect(useRecipesStore.getState().error).toBe('Erreur réseau simulée');

    configureRecipeRepository({ beforeRequest: undefined });
    const retryButton = renderer.root
      .findAllByType(Button)
      .find(b => b.props.title === 'Réessayer');
    expect(retryButton).toBeDefined();

    await act(async () => {
      retryButton?.props.onPress();
    });

    expect(useRecipesStore.getState().error).toBeNull();
    expect(useRecipesStore.getState().catalogRecipes.length).toBeGreaterThanOrEqual(
      20,
    );
  });
});
