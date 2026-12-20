import { randomUUID } from 'react-native-quick-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RecipeNotFoundError } from '../errors';
import { recipeRepository } from '../repositories';
import type { Recipe, RecipeInput } from '../types';
import { zustandStorage } from './storage';

export interface RecipesState {
  /** Built-in recipes loaded asynchronously from `recipeRepository`. */
  catalogRecipes: Recipe[];
  /** User-created recipes persisted per account (`createdBy`). */
  customRecipes: Recipe[];
  loading: boolean;
  error: string | null;
}

export interface RecipesActions {
  fetchCatalog: () => Promise<void>;
  retry: () => Promise<void>;
  getAllRecipes: (userId?: string) => Recipe[];
  getUserRecipes: (userId: string) => Recipe[];
  getRecipeById: (id: string) => Recipe | undefined;
  createRecipe: (input: RecipeInput, userId: string) => Recipe;
  updateRecipe: (
    id: string,
    updates: Partial<RecipeInput>,
    userId: string,
  ) => Recipe;
  deleteRecipe: (id: string, userId: string) => void;
  clearError: () => void;
}

export const useRecipesStore = create<RecipesState & RecipesActions>()(
  persist(
    (set, get) => ({
      catalogRecipes: [],
      customRecipes: [],
      loading: false,
      error: null,

      fetchCatalog: async () => {
        if (get().loading) {
          return;
        }
        set({ loading: true, error: null });

        try {
          const recipes = await recipeRepository.getAll();
          set({ catalogRecipes: recipes, loading: false, error: null });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Impossible de charger les recettes.';
          set({ loading: false, error: message });
        }
      },

      retry: async () => {
        set({ error: null });
        await get().fetchCatalog();
      },

      getAllRecipes: userId => {
        const { customRecipes, catalogRecipes } = get();
        const visibleCustom = userId
          ? customRecipes.filter(recipe => recipe.createdBy === userId)
          : [];
        return [...visibleCustom, ...catalogRecipes];
      },

      getUserRecipes: userId =>
        get().customRecipes.filter(recipe => recipe.createdBy === userId),

      getRecipeById: id => {
        const { customRecipes, catalogRecipes } = get();
        return (
          customRecipes.find(recipe => recipe.id === id) ??
          catalogRecipes.find(recipe => recipe.id === id)
        );
      },

      createRecipe: (input, userId) => {
        const now = new Date().toISOString();
        const newRecipe: Recipe = {
          ...input,
          id: randomUUID(),
          createdBy: userId,
          createdAt: now,
          updatedAt: now,
        };

        set(state => ({
          customRecipes: [newRecipe, ...state.customRecipes],
        }));

        return newRecipe;
      },

      updateRecipe: (id, updates, userId) => {
        const existing = get().customRecipes.find(
          recipe => recipe.id === id && recipe.createdBy === userId,
        );
        if (!existing) {
          throw new RecipeNotFoundError(id);
        }

        const updated: Recipe = {
          ...existing,
          ...updates,
          id: existing.id,
          createdBy: existing.createdBy,
          createdAt: existing.createdAt,
          updatedAt: new Date().toISOString(),
        };

        set(state => ({
          customRecipes: state.customRecipes.map(recipe =>
            recipe.id === id ? updated : recipe,
          ),
        }));

        return updated;
      },

      deleteRecipe: (id, userId) => {
        set(state => ({
          customRecipes: state.customRecipes.filter(
            recipe => !(recipe.id === id && recipe.createdBy === userId),
          ),
        }));
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'cooknote-recipes',
      storage: createJSONStorage(() => zustandStorage),
      partialize: state => ({ customRecipes: state.customRecipes }),
    },
  ),
);
