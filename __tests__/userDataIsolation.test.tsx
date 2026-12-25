import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { useAuthStore } from '../src/store/useAuthStore';
import {
  useFavoriteIds,
  useFavoritesStore,
} from '../src/store/useFavoritesStore';
import {
  useJournalEntries,
  useJournalStore,
} from '../src/store/useJournalStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import {
  useShoppingItems,
  useShoppingStore,
} from '../src/store/useShoppingStore';
import type { PublicUser, Recipe, RecipeInput } from '../src/types';

const alice: PublicUser = {
  id: 'alice',
  name: 'Alice',
  email: 'alice@example.com',
  createdAt: '2026-12-20T00:00:00.000Z',
};
const bob: PublicUser = {
  id: 'bob',
  name: 'Bob',
  email: 'bob@example.com',
  createdAt: '2026-12-20T00:00:00.000Z',
};

const recipe: Recipe = {
  id: 'r1',
  title: 'Crêpes',
  description: 'Maison.',
  category: 'Dessert',
  difficulty: 'easy',
  prepTime: 10,
  cookTime: 20,
  servings: 4,
  ingredients: [{ name: 'Farine', quantity: 250, unit: 'g' }],
  steps: ['Mélanger.'],
  imageUri: 'https://example.com/r.jpg',
};

// The catalog recipe has no createdBy, so it can be used as a form input
const recipeInput: RecipeInput = recipe;

/** What the screens read for the connected user, through the store hooks. */
interface Visible {
  favorites: readonly string[];
  shopping: number;
  journal: number;
}

let visible: Visible = { favorites: [], shopping: 0, journal: 0 };

function Probe(): null {
  visible = {
    favorites: useFavoriteIds(),
    shopping: useShoppingItems().length,
    journal: useJournalEntries().length,
  };
  return null;
}

async function loginAs(user: PublicUser | null): Promise<void> {
  await act(async () => {
    useAuthStore.setState({ user });
  });
}

describe('user data isolation (D7)', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null });
    useFavoritesStore.setState({ byUser: {} });
    useShoppingStore.setState({ byUser: {} });
    useJournalStore.setState({ byUser: {} });
    useRecipesStore.setState({ customRecipes: [], catalogRecipes: [recipe] });
  });

  it('two accounts on the same phone share nothing', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<Probe />);
    });

    // Alice fills her data
    await loginAs(alice);
    await act(async () => {
      useFavoritesStore.getState().toggle(alice.id, recipe.id);
      useShoppingStore.getState().addFromRecipe(alice.id, recipe, 4);
      useJournalStore.getState().addEntry(alice.id, {
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        photoUri: 'file:///photo.jpg',
        date: '2026-12-24T00:00:00.000Z',
        rating: 5,
        comment: 'Top',
      });
    });
    expect(visible.favorites).toEqual([recipe.id]);
    expect(visible.shopping).toBe(1);
    expect(visible.journal).toBe(1);

    // Bob logs in on the same phone: he sees nothing of Alice
    await loginAs(bob);
    expect(visible).toEqual({ favorites: [], shopping: 0, journal: 0 });

    // Alice comes back: her data is still there
    await loginAs(alice);
    expect(visible.favorites).toEqual([recipe.id]);
    expect(visible.shopping).toBe(1);
    expect(visible.journal).toBe(1);

    // Nobody logged in: nothing visible
    await loginAs(null);
    expect(visible).toEqual({ favorites: [], shopping: 0, journal: 0 });

    await act(async () => renderer.unmount());
  });

  it('a custom recipe is only visible to the account that created it', () => {
    const mine = useRecipesStore
      .getState()
      .createRecipe({ ...recipeInput, title: 'Tarte d’Alice' }, alice.id);
    const store = useRecipesStore.getState();

    expect(store.getRecipeById(mine.id, alice.id)?.title).toBe('Tarte d’Alice');
    // Bob cannot open it, even with its id (QR code, link)
    expect(store.getRecipeById(mine.id, bob.id)).toBeUndefined();
    expect(store.getRecipeById(mine.id)).toBeUndefined();
    // Catalog recipes stay visible to everyone
    expect(store.getRecipeById(recipe.id, bob.id)?.title).toBe('Crêpes');

    expect(store.getUserRecipes(bob.id)).toHaveLength(0);
    expect(store.getAllRecipes(bob.id).map(item => item.id)).toEqual([
      recipe.id,
    ]);
  });

  it('an account cannot edit or delete the recipe of another one', () => {
    const mine = useRecipesStore.getState().createRecipe(recipeInput, alice.id);

    expect(() =>
      useRecipesStore
        .getState()
        .updateRecipe(mine.id, { title: 'Volée' }, bob.id),
    ).toThrow();
    useRecipesStore.getState().deleteRecipe(mine.id, bob.id);

    expect(
      useRecipesStore.getState().getRecipeById(mine.id, alice.id)?.title,
    ).toBe('Crêpes');
  });
});
