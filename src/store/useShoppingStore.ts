import { randomUUID } from 'react-native-quick-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type {
  AddFromRecipeHandler,
  PublicUser,
  Recipe,
  ShoppingItem,
} from '../types';
import { scaleIngredients } from '../utils/scaleQuantity';
import { zustandStorage } from './storage';
import { useAuthStore } from './useAuthStore';

type UserId = PublicUser['id'];
type ItemId = ShoppingItem['id'];

export interface ShoppingState {
  /** Shopping list of each account, so two accounts share nothing. */
  byUser: Record<UserId, readonly ShoppingItem[]>;
}

export interface ShoppingActions {
  addFromRecipe: (userId: UserId, recipe: Recipe, servings: number) => void;
  toggleChecked: (userId: UserId, itemId: ItemId) => void;
  /** Checks or unchecks several items at once (merged line, X2). */
  setChecked: (
    userId: UserId,
    itemIds: readonly ItemId[],
    checked: boolean,
  ) => void;
  removeChecked: (userId: UserId) => void;
  clear: (userId: UserId) => void;
}

export interface ShoppingProgress {
  checked: number;
  total: number;
}

const NO_ITEMS: readonly ShoppingItem[] = [];

/** Derived value: never stored, always computed from the items. */
export function countShopping(items: readonly ShoppingItem[]): ShoppingProgress {
  return {
    checked: items.filter(item => item.checked).length,
    total: items.length,
  };
}

export const useShoppingStore = create<ShoppingState & ShoppingActions>()(
  persist(
    set => {
      const update = (
        userId: UserId,
        change: (items: readonly ShoppingItem[]) => readonly ShoppingItem[],
      ) =>
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: change(state.byUser[userId] ?? NO_ITEMS),
          },
        }));

      return {
        byUser: {},

        addFromRecipe: (userId, recipe, servings) => {
          const ingredients = scaleIngredients(
            recipe.ingredients,
            recipe.servings,
            servings,
          );
          const newItems: ShoppingItem[] = ingredients.map(ingredient => ({
            id: randomUUID(),
            name: ingredient.name,
            quantity: ingredient.quantity,
            unit: ingredient.unit,
            checked: false,
            recipeId: recipe.id,
            recipeTitle: recipe.title,
          }));
          update(userId, items => [...items, ...newItems]);
        },

        toggleChecked: (userId, itemId) =>
          update(userId, items =>
            items.map(item =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          ),

        setChecked: (userId, itemIds, checked) =>
          update(userId, items =>
            items.map(item =>
              itemIds.includes(item.id) ? { ...item, checked } : item,
            ),
          ),

        removeChecked: userId =>
          update(userId, items => items.filter(item => !item.checked)),

        clear: userId => update(userId, () => NO_ITEMS),
      };
    },
    {
      name: 'cooknote-shopping',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ byUser }) => ({ byUser }),
      version: 1,
    },
  ),
);

/** Shopping list of the connected user (empty without a session). */
export const useShoppingItems = (): readonly ShoppingItem[] => {
  const userId = useAuthStore(state => state.user?.id);
  return useShoppingStore(state =>
    userId ? state.byUser[userId] ?? NO_ITEMS : NO_ITEMS,
  );
};

/** « x / y articles achetés », computed by a selector. */
export const useShoppingProgress = (): ShoppingProgress => {
  const userId = useAuthStore(state => state.user?.id);
  return useShoppingStore(
    useShallow(state =>
      countShopping(userId ? state.byUser[userId] ?? NO_ITEMS : NO_ITEMS),
    ),
  );
};

/** Contract with the recipe detail screen (F5): see `AddFromRecipeHandler`. */
export const useAddFromRecipe = (): AddFromRecipeHandler => {
  const userId = useAuthStore(state => state.user?.id);
  const addFromRecipe = useShoppingStore(state => state.addFromRecipe);
  return (recipe, servings) => {
    if (userId) {
      addFromRecipe(userId, recipe, servings);
    }
  };
};

/** Actions of the shopping screen (F8) for the connected user. */
export const useShoppingActions = () => {
  const userId = useAuthStore(state => state.user?.id);
  const { toggleChecked, setChecked, removeChecked, clear } = useShoppingStore(
    useShallow(state => ({
      toggleChecked: state.toggleChecked,
      setChecked: state.setChecked,
      removeChecked: state.removeChecked,
      clear: state.clear,
    })),
  );
  return {
    toggleChecked: (itemId: ItemId) => {
      if (userId) {
        toggleChecked(userId, itemId);
      }
    },
    setChecked: (itemIds: readonly ItemId[], checked: boolean) => {
      if (userId) {
        setChecked(userId, itemIds, checked);
      }
    },
    removeChecked: () => {
      if (userId) {
        removeChecked(userId);
      }
    },
    clear: () => {
      if (userId) {
        clear(userId);
      }
    },
  };
};
