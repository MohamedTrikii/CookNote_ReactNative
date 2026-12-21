import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { storage } from '../src/store/storage';
import { useAuthStore } from '../src/store/useAuthStore';
import {
  countShopping,
  useAddFromRecipe,
  useShoppingActions,
  useShoppingProgress,
  useShoppingStore,
} from '../src/store/useShoppingStore';
import type { Recipe } from '../src/types';

const crepes: Recipe = {
  id: 'recipe-crepes',
  title: 'Crêpes',
  description: 'Des crêpes simples.',
  category: 'Dessert',
  difficulty: 'easy',
  prepTime: 10,
  cookTime: 15,
  servings: 4,
  ingredients: [
    { name: 'Farine', quantity: 250, unit: 'g' },
    { name: 'Lait', quantity: 500, unit: 'ml' },
  ],
  steps: ['Mélanger puis cuire.'],
  imageUri: 'crepes.jpg',
  createdAt: '2026-12-21T00:00:00.000Z',
  updatedAt: '2026-12-21T00:00:00.000Z',
};

const sami = {
  id: 'user-sami',
  name: 'Sami',
  email: 'sami@example.com',
  createdAt: '2026-12-21T00:00:00.000Z',
};
const lina = { ...sami, id: 'user-lina', name: 'Lina', email: 'lina@example.com' };

const shopping = () => useShoppingStore.getState();
const itemsOf = (userId: string) => shopping().byUser[userId] ?? [];

describe('useShoppingStore (D5)', () => {
  beforeEach(() => {
    storage.clearAll();
    useShoppingStore.setState({ byUser: {} });
    useAuthStore.setState({ user: null });
  });

  it('adds the ingredients of a recipe for the chosen servings', () => {
    shopping().addFromRecipe(sami.id, crepes, 2);

    expect(itemsOf(sami.id)).toEqual([
      expect.objectContaining({
        name: 'Farine',
        quantity: 125,
        unit: 'g',
        checked: false,
        recipeId: 'recipe-crepes',
        recipeTitle: 'Crêpes',
      }),
      expect.objectContaining({ name: 'Lait', quantity: 250, unit: 'ml' }),
    ]);
    const [farine, lait] = itemsOf(sami.id);
    expect(farine?.id).not.toBe(lait?.id);
  });

  it('checks, unchecks and removes the checked items', () => {
    shopping().addFromRecipe(sami.id, crepes, 4);
    const farineId = itemsOf(sami.id)[0]?.id ?? '';

    shopping().toggleChecked(sami.id, farineId);
    expect(itemsOf(sami.id)[0]?.checked).toBe(true);
    shopping().toggleChecked(sami.id, farineId);
    expect(itemsOf(sami.id)[0]?.checked).toBe(false);

    shopping().toggleChecked(sami.id, farineId);
    shopping().removeChecked(sami.id);
    expect(itemsOf(sami.id).map(item => item.name)).toEqual(['Lait']);
  });

  it('clears the list of one user only', () => {
    shopping().addFromRecipe(sami.id, crepes, 4);
    shopping().addFromRecipe(lina.id, crepes, 4);

    shopping().clear(sami.id);

    expect(itemsOf(sami.id)).toEqual([]);
    expect(itemsOf(lina.id)).toHaveLength(2);
  });

  it('counts the checked items', () => {
    shopping().addFromRecipe(sami.id, crepes, 4);
    expect(countShopping(itemsOf(sami.id))).toEqual({ checked: 0, total: 2 });

    shopping().toggleChecked(sami.id, itemsOf(sami.id)[1]?.id ?? '');
    expect(countShopping(itemsOf(sami.id))).toEqual({ checked: 1, total: 2 });
  });

  it('restores the list of each user after a restart', async () => {
    shopping().addFromRecipe(sami.id, crepes, 4);
    shopping().addFromRecipe(lina.id, crepes, 8);
    const before = shopping().byUser;
    const saved = storage.getString('cooknote-shopping');

    // Restart: the memory is empty, only MMKV keeps the data
    useShoppingStore.setState({ byUser: {} });
    storage.set('cooknote-shopping', saved ?? '');
    await useShoppingStore.persist.rehydrate();

    expect(shopping().byUser).toEqual(before);
  });

  it('gives the hooks the list of the connected user only', async () => {
    shopping().addFromRecipe(lina.id, crepes, 4);
    let add: ReturnType<typeof useAddFromRecipe> = () => {};
    let actions!: ReturnType<typeof useShoppingActions>;

    function Probe() {
      add = useAddFromRecipe();
      actions = useShoppingActions();
      const { checked, total } = useShoppingProgress();
      return <Text>{`${checked} / ${total}`}</Text>;
    }

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      useAuthStore.setState({ user: sami });
      renderer = ReactTestRenderer.create(<Probe />);
    });
    const text = () => renderer.root.findByType(Text).props.children;
    expect(text()).toBe('0 / 0');

    await act(async () => add(crepes, 4));
    expect(text()).toBe('0 / 2');

    await act(async () => actions.toggleChecked(itemsOf(sami.id)[0]?.id ?? ''));
    expect(text()).toBe('1 / 2');

    await act(async () => actions.removeChecked());
    expect(text()).toBe('0 / 1');

    await act(async () => actions.clear());
    expect(text()).toBe('0 / 0');

    // Lina keeps her own list
    await act(async () => {
      useAuthStore.setState({ user: lina });
    });
    expect(text()).toBe('0 / 2');

    // Without a session nothing is shown and nothing is saved
    await act(async () => {
      useAuthStore.setState({ user: null });
    });
    expect(text()).toBe('0 / 0');
    await act(async () => add(crepes, 4));
    expect(Object.keys(shopping().byUser)).toEqual([lina.id, sami.id]);

    await act(async () => renderer.unmount());
  });
});
