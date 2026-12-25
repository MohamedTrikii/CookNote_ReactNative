import { RecipeNotFoundError } from '../errors';
import { loadRecipesCatalog } from '../services/recipeCatalog';
import type { Category, Recipe } from '../types';

export interface RecipeRepositoryConfig {
  /** Simulated async latency in milliseconds. Defaults to `250`. */
  delayMs: number;
  /** Optional error simulation hook (e.g. 1-in-3 failure mode from C6). */
  beforeRequest?: () => void;
}

const config: RecipeRepositoryConfig = {
  delayMs: 250,
  beforeRequest: undefined,
};

/**
 * Allows configuring simulated latency and error injection (C6) for `recipeRepository`.
 */
export function configureRecipeRepository(
  partial: Partial<RecipeRepositoryConfig>,
): void {
  if (partial.delayMs !== undefined) {
    config.delayMs = Math.max(0, partial.delayMs);
  }
  if ('beforeRequest' in partial) {
    config.beforeRequest = partial.beforeRequest;
  }
}

function delay(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

async function simulateRequest<T>(operation: () => T): Promise<T> {
  await delay(config.delayMs);
  config.beforeRequest?.();
  return operation();
}

function normalizeSearchTerm(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Asynchronous repository for reading recipes from the validated local catalog.
 */
export const recipeRepository = {
  /**
   * Returns all recipes in the catalog.
   */
  getAll(): Promise<Recipe[]> {
    return simulateRequest(() => [...loadRecipesCatalog()]);
  },

  /**
   * Returns a single recipe by its ID, or rejects with `RecipeNotFoundError`.
   */
  getById(id: string): Promise<Recipe> {
    return simulateRequest(() => {
      const recipe = loadRecipesCatalog().find(item => item.id === id);
      if (!recipe) {
        throw new RecipeNotFoundError(id);
      }
      return recipe;
    });
  },

  /**
   * Returns all recipes belonging to the specified category.
   */
  getByCategory(category: Category): Promise<Recipe[]> {
    return simulateRequest(() =>
      loadRecipesCatalog().filter(item => item.category === category),
    );
  },

  /**
   * Searches recipes by title, description, category, or ingredient name.
   */
  search(query: string): Promise<Recipe[]> {
    return simulateRequest(() => {
      const term = normalizeSearchTerm(query);
      const catalog = loadRecipesCatalog();
      if (!term) {
        return [...catalog];
      }

      return catalog.filter(recipe => {
        if (recipe.title.toLowerCase().includes(term)) {
          return true;
        }
        if (recipe.description.toLowerCase().includes(term)) {
          return true;
        }
        if (recipe.category.toLowerCase().includes(term)) {
          return true;
        }
        return recipe.ingredients.some(ing =>
          ing.name.toLowerCase().includes(term),
        );
      });
    });
  },

  /**
   * Returns a random recipe from the catalog.
   */
  getRandom(): Promise<Recipe> {
    return simulateRequest(() => {
      const catalog = loadRecipesCatalog();
      if (catalog.length === 0) {
        throw new RecipeNotFoundError('random');
      }
      const randomIndex = Math.floor(Math.random() * catalog.length);
      const selected = catalog[randomIndex];
      if (!selected) {
        throw new RecipeNotFoundError('random');
      }
      return selected;
    });
  },
};
