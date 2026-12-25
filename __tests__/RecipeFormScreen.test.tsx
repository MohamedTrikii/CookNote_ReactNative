import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Button, Input, Text } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import { RecipeFormScreen } from '../src/screens/RecipeFormScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useRecipesStore } from '../src/store/useRecipesStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

describe('RecipeFormScreen (F7)', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;
  const mockReplace = jest.fn();
  const mockGoBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'user-1',
        name: 'Sami',
        email: 'sami@example.com',
        createdAt: '2026-12-20T00:00:00.000Z',
      },
    });
    useRecipesStore.setState({
      catalogRecipes: [],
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

  async function renderForm(recipeId?: string) {
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <ThemeProvider initialMode="light">
            <RecipeFormScreen
              route={{
                key: 'RecipeForm-1',
                name: 'RecipeForm',
                params: recipeId ? { recipeId } : undefined,
              }}
              navigation={
                { replace: mockReplace, goBack: mockGoBack } as never
              }
            />
          </ThemeProvider>
        </SafeAreaProvider>,
      );
    });
  }

  async function fillInput(
    matcher: (props: Record<string, unknown>) => boolean,
    value: string,
  ) {
    const input = renderer.root
      .findAllByType(Input)
      .find(item => matcher(item.props));
    expect(input).toBeDefined();
    await act(async () => {
      input?.props.onChangeText(value);
    });
  }

  it('shows validation errors when submitting an empty form', async () => {
    await renderForm();

    const submit = renderer.root
      .findAllByType(Button)
      .find(b => b.props.title === 'Créer la recette');
    expect(submit).toBeDefined();

    await act(async () => {
      submit?.props.onPress();
    });

    expect(useRecipesStore.getState().customRecipes).toHaveLength(0);
    const errorTexts = renderer.root
      .findAllByType(Text)
      .filter(t => t.props.color === 'error');
    expect(errorTexts.length).toBeGreaterThan(0);
  });

  it('creates a recipe and navigates to RecipeDetail on valid submit', async () => {
    await renderForm();

    await fillInput(p => p.label === 'Titre', 'Quiche Lorraine');
    await fillInput(
      p => p.label === 'Description',
      'Une quiche traditionnelle dorée et savoureuse.',
    );
    await fillInput(p => p.placeholder === 'Nom (ex : Farine)', 'Lardons');
    await fillInput(p => p.placeholder === 'Quantité', '150');
    await fillInput(
      p => p.placeholder === "Décrivez l'étape 1...",
      'Cuire 35 minutes au four à 180°C.',
    );

    const submit = renderer.root
      .findAllByType(Button)
      .find(b => b.props.title === 'Créer la recette');
    await act(async () => {
      submit?.props.onPress();
    });

    const created = useRecipesStore.getState().customRecipes;
    expect(created).toHaveLength(1);
    expect(created[0]?.title).toBe('Quiche Lorraine');
    expect(mockReplace).toHaveBeenCalledWith('RecipeDetail', {
      recipeId: created[0]?.id,
    });
  });

  it('updates an existing recipe in edit mode', async () => {
    const existing = useRecipesStore.getState().createRecipe(
      {
        title: 'Soupe Verte',
        description: 'Une soupe simple et rapide aux légumes verts.',
        category: 'Entrée',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 20,
        servings: 4,
        ingredients: [{ name: 'Courgette', quantity: 300, unit: 'g' }],
        steps: ['Cuire et mixer les légumes.'],
        imageUri: 'https://example.com/soupe.jpg',
      },
      'user-1',
    );

    await renderForm(existing.id);
    await fillInput(p => p.label === 'Titre', 'Velouté Vert');

    const saveButton = renderer.root
      .findAllByType(Button)
      .find(b => b.props.title === 'Enregistrer les modifications');
    expect(saveButton).toBeDefined();

    await act(async () => {
      saveButton?.props.onPress();
    });

    expect(
      useRecipesStore.getState().getRecipeById(existing.id, 'user-1')?.title,
    ).toBe('Velouté Vert');
    expect(mockReplace).toHaveBeenCalledWith('RecipeDetail', {
      recipeId: existing.id,
    });
  });
});
