import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, RecipeCard, SegmentedControl } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import type { MyRecipesStackScreenProps } from '../src/navigation/types';
import { configureRecipeRepository } from '../src/repositories';
import { MyRecipesScreen } from '../src/screens/MyRecipesScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useFavoritesStore } from '../src/store/useFavoritesStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import type { Recipe } from '../src/types';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const user = {
  id: 'user-1',
  name: 'Sami',
  email: 'sami@example.com',
  createdAt: '2026-12-20T00:00:00.000Z',
};

const makeRecipe = (id: string, title: string, createdBy?: string): Recipe => ({
  id,
  title,
  description: `${title} maison.`,
  category: 'Dessert',
  difficulty: 'easy',
  prepTime: 10,
  cookTime: 20,
  servings: 4,
  ingredients: [{ name: 'Sucre', quantity: 100, unit: 'g' }],
  steps: ['Mélanger.'],
  imageUri: 'https://example.com/r.jpg',
  createdBy,
});

const fondant = makeRecipe('mine-1', 'Mon fondant', user.id);
const tarte = makeRecipe('mine-2', 'Ma tarte', user.id);
const other = makeRecipe('other-1', 'Recette de Lina', 'user-2');
const catalogCrepes = makeRecipe('cat-1', 'Crêpes');

let renderer: ReactTestRenderer.ReactTestRenderer;
const navigate = jest.fn();

async function renderScreen() {
  const props = {
    navigation: { navigate },
    route: { key: 'MyRecipesList', name: 'MyRecipesList' },
  } as unknown as MyRecipesStackScreenProps<'MyRecipesList'>;
  await act(async () => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider>
        <ThemeProvider>
          <NavigationContainer>
            <MyRecipesScreen {...props} />
          </NavigationContainer>
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
}

const titles = () =>
  renderer.root
    .findAllByType(RecipeCard)
    .map(card => card.props.recipe.title as string);

const texts = () =>
  renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(node => [node.props.children].flat().join(''))
    .join(' | ');

const showSegment = (value: string) =>
  act(async () =>
    renderer.root.findByType(SegmentedControl).props.onChange(value),
  );

const buttons = (title: string) =>
  renderer.root
    .findAllByType(Button)
    .filter(button => button.props.title === title);

describe('MyRecipesScreen (F6)', () => {
  beforeEach(() => {
    navigate.mockClear();
    configureRecipeRepository({ delayMs: 0, beforeRequest: undefined });
    useAuthStore.setState({ user });
    useRecipesStore.setState({
      catalogRecipes: [catalogCrepes],
      customRecipes: [fondant, other, tarte],
      loading: false,
      error: null,
    });
    useFavoritesStore.setState({
      byUser: { [user.id]: ['cat-1', 'mine-2', 'deleted-id'] },
    });
  });

  afterEach(async () => {
    await act(async () => renderer?.unmount());
    jest.restoreAllMocks();
  });

  it('shows my favorites (catalog and mine) and skips unknown ids', async () => {
    await renderScreen();
    expect(titles()).toEqual(['Crêpes', 'Ma tarte']);
    expect(texts()).toContain('Favoris (2)');
    expect(texts()).toContain('Créées par moi (2)');
  });

  it('shows only the recipes I created, with edit and delete', async () => {
    await renderScreen();
    await showSegment('created');
    expect(titles()).toEqual(['Mon fondant', 'Ma tarte']);
    expect(buttons('Supprimer')).toHaveLength(2);

    await act(async () => buttons('Modifier')[0]?.props.onPress());
    expect(navigate).toHaveBeenCalledWith('RecipeForm', {
      recipeId: 'mine-1',
    });
  });

  it('asks before deleting, and Annuler keeps the recipe', async () => {
    const alert = jest.spyOn(Alert, 'alert');
    await renderScreen();
    await showSegment('created');
    await act(async () => buttons('Supprimer')[0]?.props.onPress());

    expect(alert).toHaveBeenCalledTimes(1);
    expect(alert.mock.calls[0]?.[1]).toContain('Mon fondant');
    const choices = alert.mock.calls[0]?.[2] ?? [];
    await act(async () =>
      choices.find(choice => choice.text === 'Annuler')?.onPress?.(),
    );
    expect(titles()).toEqual(['Mon fondant', 'Ma tarte']);

    await act(async () => buttons('Supprimer')[0]?.props.onPress());
    const confirm = (alert.mock.calls[1]?.[2] ?? []).find(
      choice => choice.text === 'Supprimer',
    );
    await act(async () => confirm?.onPress?.());

    expect(titles()).toEqual(['Ma tarte']);
    expect(
      useRecipesStore.getState().customRecipes.map(recipe => recipe.id),
    ).toEqual(['other-1', 'mine-2']);
  });

  it('shows the empty messages', async () => {
    useFavoritesStore.setState({ byUser: {} });
    useRecipesStore.setState({ customRecipes: [other] });
    await renderScreen();
    expect(texts()).toContain('Aucun favori pour');

    await showSegment('created');
    expect(texts()).toContain("Vous n'avez pas encore créé de recette.");
  });

  it('loads the catalog when it is empty', async () => {
    useRecipesStore.setState({ catalogRecipes: [] });
    await renderScreen();
    await act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 10));
    });
    expect(useRecipesStore.getState().catalogRecipes.length).toBeGreaterThan(0);
  });
});
