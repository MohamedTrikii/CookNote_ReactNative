import { randomUUID } from 'react-native-quick-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RecipeNotFoundError } from '../errors';
import { recipeRepository } from '../repositories';
import type { Category, Difficulty, Recipe, RecipeInput } from '../types';
import { zustandStorage } from './storage';

export interface RecipeFilters {
  query?: string;
  category?: Category | null;
  difficulty?: Difficulty | null;
  userId?: string;
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export interface RecipesState {
  /** Built-in recipes loaded asynchronously from `recipeRepository`. */
  catalogRecipes: Recipe[];
  /** User-created recipes persisted per account (`createdBy`). */
  customRecipes: Recipe[];
  /** Featured random recipe displayed on the Discover screen. */
  randomRecipe: Recipe | null;
  randomLoading: boolean;
  loading: boolean;
  error: string | null;
  /** Category currently loaded with `getByCategory` (F4). */
  category: Category | null;
  categoryRecipes: Recipe[];
  categoryStatus: RequestStatus;
  categoryError: string | null;
}

export interface RecipesActions {
  fetchCatalog: () => Promise<void>;
  fetchRandomRecipe: () => Promise<void>;
  retry: () => Promise<void>;
  fetchByCategory: (category: Category) => Promise<void>;
  getAllRecipes: (userId?: string) => Recipe[];
  filterRecipes: (filters: RecipeFilters) => Recipe[];
  getUserRecipes: (userId: string) => Recipe[];
  /** A custom recipe is only returned to the account that created it (D7). */
  getRecipeById: (id: string, userId?: string) => Recipe | undefined;
  createRecipe: (input: RecipeInput, userId: string) => Recipe;
  updateRecipe: (
    id: string,
    updates: Partial<RecipeInput>,
    userId: string,
  ) => Recipe;
  deleteRecipe: (id: string, userId: string) => void;
  clearError: () => void;
}

export function filterRecipeList(
  recipes: readonly Recipe[],
  { query, category, difficulty }: Omit<RecipeFilters, 'userId'>,
): Recipe[] {
  const term = query?.trim().toLowerCase() ?? '';

  return recipes.filter(recipe => {
    if (category && recipe.category !== category) {
      return false;
    }
    if (difficulty && recipe.difficulty !== difficulty) {
      return false;
    }
    if (!term) {
      return true;
    }

    return (
      recipe.title.toLowerCase().includes(term) ||
      recipe.description.toLowerCase().includes(term) ||
      recipe.category.toLowerCase().includes(term) ||
      recipe.ingredients.some(ing => ing.name.toLowerCase().includes(term))
    );
  });
}

export const useRecipesStore = create<RecipesState & RecipesActions>()(
  persist(
    (set, get) => ({
      catalogRecipes: [],
      customRecipes: [],
      randomRecipe: null,
      randomLoading: false,
      loading: false,
      error: null,
      category: null,
      categoryRecipes: [],
      categoryStatus: 'idle',
      categoryError: null,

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

      fetchRandomRecipe: async () => {
        if (get().randomLoading) {
          return;
        }
        set({ randomLoading: true });

        try {
          const recipe = await recipeRepository.getRandom();
          set({ randomRecipe: recipe, randomLoading: false });
        } catch {
          set({ randomLoading: false });
        }
      },

      retry: async () => {
        set({ error: null });
        await get().fetchCatalog();
      },

      fetchByCategory: async category => {
        set(state => ({
          category,
          // Keep the list only when reloading the same category.
          categoryRecipes:
            state.category === category ? state.categoryRecipes : [],
          categoryStatus: 'loading',
          categoryError: null,
        }));

        try {
          const recipes = await recipeRepository.getByCategory(category);
          // Ignore an old answer if another category was opened meanwhile.
          if (get().category === category) {
            set({ categoryRecipes: recipes, categoryStatus: 'success' });
          }
        } catch (err) {
          if (get().category === category) {
            const message =
              err instanceof Error
                ? err.message
                : 'Impossible de charger cette catégorie.';
            set({ categoryStatus: 'error', categoryError: message });
          }
        }
      },

      getAllRecipes: userId => {
        const { customRecipes, catalogRecipes } = get();
        const visibleCustom = userId
          ? customRecipes.filter(recipe => recipe.createdBy === userId)
          : [];
        return [...visibleCustom, ...catalogRecipes];
      },

      filterRecipes: ({ query, category, difficulty, userId }) =>
        filterRecipeList(get().getAllRecipes(userId), {
          query,
          category,
          difficulty,
        }),

      getUserRecipes: userId =>
        get().customRecipes.filter(recipe => recipe.createdBy === userId),

      getRecipeById: (id, userId) => {
        const { customRecipes, catalogRecipes } = get();
        return (
          customRecipes.find(
            recipe => recipe.id === id && recipe.createdBy === userId,
          ) ?? catalogRecipes.find(recipe => recipe.id === id)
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
