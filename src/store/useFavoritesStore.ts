import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PublicUser, Recipe } from '../types';
import { zustandStorage } from './storage';
import { useAuthStore } from './useAuthStore';

type UserId = PublicUser['id'];
type RecipeId = Recipe['id'];

export interface FavoritesState {
  /** Favorite recipe ids of each account, so two accounts share nothing. */
  byUser: Record<UserId, readonly RecipeId[]>;
}

export interface FavoritesActions {
  toggle: (userId: UserId, recipeId: RecipeId) => void;
  clear: (userId: UserId) => void;
}

const NO_FAVORITES: readonly RecipeId[] = [];

export const useFavoritesStore = create<FavoritesState & FavoritesActions>()(
  persist(
    set => ({
      byUser: {},

      toggle: (userId, recipeId) =>
        set(state => {
          const ids = state.byUser[userId] ?? NO_FAVORITES;
          return {
            byUser: {
              ...state.byUser,
              [userId]: ids.includes(recipeId)
                ? ids.filter(id => id !== recipeId)
                : [...ids, recipeId],
            },
          };
        }),

      clear: userId =>
        set(state => {
          const others = { ...state.byUser };
          delete others[userId];
          return { byUser: others };
        }),
    }),
    {
      name: 'cooknote-favorites',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ byUser }) => ({ byUser }),
      version: 1,
    },
  ),
);

/** Favorites of the connected user (empty without a session). */
export const useFavoriteIds = (): readonly RecipeId[] => {
  const userId = useAuthStore(state => state.user?.id);
  return useFavoritesStore(state =>
    userId ? state.byUser[userId] ?? NO_FAVORITES : NO_FAVORITES,
  );
};

export const useIsFavorite = (recipeId: RecipeId): boolean =>
  useFavoriteIds().includes(recipeId);

export const useFavoritesCount = (): number => useFavoriteIds().length;

/** Adds or removes a recipe for the connected user. */
export const useToggleFavorite = (): ((recipeId: RecipeId) => void) => {
  const userId = useAuthStore(state => state.user?.id);
  const toggle = useFavoritesStore(state => state.toggle);
  return (recipeId: RecipeId) => {
    if (userId) {
      toggle(userId, recipeId);
    }
  };
};
