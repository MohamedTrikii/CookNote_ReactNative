import { configureRecipeRepository } from '../src/repositories';
import { useRecipesStore } from '../src/store/useRecipesStore';
import type { RecipeInput } from '../src/types';

jest.mock('../src/store/storage', () => {
  const memory = new Map<string, string>();
  return {
    zustandStorage: {
      getItem: (name: string) => memory.get(name) ?? null,
      setItem: (name: string, value: string) => {
        memory.set(name, value);
      },
      removeItem: (name: string) => {
        memory.delete(name);
      },
    },
  };
});

jest.mock('react-native-quick-crypto', () => {
  let counter = 0;
  return {
    randomUUID: () => {
      counter += 1;
      return `mock-uuid-${counter}`;
    },
  };
});

const sampleInput: RecipeInput = {
  title: 'Crêpes Maison',
  description: 'Une recette simple et rapide de crêpes légères.',
  category: 'Dessert',
  difficulty: 'easy',
  prepTime: 10,
  cookTime: 15,
  servings: 4,
  ingredients: [{ name: 'Farine', quantity: 250, unit: 'g' }],
  steps: ['Mélanger les ingrédients et cuire à la poêle.'],
  imageUri: 'https://example.com/crepes.jpg',
};

describe('useRecipesStore (D3)', () => {
  beforeEach(() => {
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

  it('fetches a random recipe and filters recipes by query, category, and difficulty', async () => {
    await useRecipesStore.getState().fetchCatalog();
    await useRecipesStore.getState().fetchRandomRecipe();

    const { randomRecipe } = useRecipesStore.getState();
    expect(randomRecipe).not.toBeNull();

    const desserts = useRecipesStore
      .getState()
      .filterRecipes({ category: 'Dessert', difficulty: 'easy' });
    expect(desserts.length).toBeGreaterThan(0);
    expect(
      desserts.every(r => r.category === 'Dessert' && r.difficulty === 'easy'),
    ).toBe(true);

    const byQuery = useRecipesStore
      .getState()
      .filterRecipes({ query: 'tiramisu' });
    expect(
      byQuery.some(r => r.title.toLowerCase().includes('tiramisu')),
    ).toBe(true);
  });

  it('loads catalog recipes and handles error/retry', async () => {
    configureRecipeRepository({
      beforeRequest: () => {
        throw new Error('Erreur simulée');
      },
    });

    await useRecipesStore.getState().fetchCatalog();
    expect(useRecipesStore.getState().error).toBe('Erreur simulée');
    expect(useRecipesStore.getState().loading).toBe(false);

    configureRecipeRepository({ beforeRequest: undefined });
    await useRecipesStore.getState().retry();
    expect(useRecipesStore.getState().error).toBeNull();
    expect(useRecipesStore.getState().catalogRecipes.length).toBeGreaterThanOrEqual(
      20,
    );
  });

  it('supports per-user CRUD on custom recipes', () => {
    const store = useRecipesStore.getState();
    const created = store.createRecipe(sampleInput, 'user-1');
    store.createRecipe({ ...sampleInput, title: 'Autre Recette' }, 'user-2');

    expect(useRecipesStore.getState().getUserRecipes('user-1')).toHaveLength(1);
    expect(useRecipesStore.getState().getUserRecipes('user-2')).toHaveLength(1);

    const updated = useRecipesStore
      .getState()
      .updateRecipe(created.id, { title: 'Crêpes Suzette' }, 'user-1');
    expect(updated.title).toBe('Crêpes Suzette');

    useRecipesStore.getState().deleteRecipe(created.id, 'user-1');
    expect(useRecipesStore.getState().getUserRecipes('user-1')).toHaveLength(0);
    expect(useRecipesStore.getState().getUserRecipes('user-2')).toHaveLength(1);
  });
});
