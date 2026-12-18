/**
 * Difficulty levels supported by CookNote recipes.
 */
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/**
 * The 5 recipe categories in the CookNote catalog.
 */
export const CATEGORIES = [
  'Entrée',
  'Plat',
  'Dessert',
  'Boisson',
  'Snack',
] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * A single ingredient entry within a recipe.
 */
export interface Ingredient {
  id?: string;
  name: string;
  quantity: number;
  unit: string;
}

/**
 * Core Recipe domain model shared across catalog, stores, and UI.
 */
export interface Recipe {
  id: string;
  title: string;
  description: string;
  category: Category;
  difficulty: Difficulty;
  /** Preparation time in minutes. */
  prepTime: number;
  /** Cooking time in minutes. */
  cookTime: number;
  /** Default number of servings. */
  servings: number;
  ingredients: Ingredient[];
  steps: string[];
  imageUri: string;
  /** User ID of the author for custom user-created recipes. */
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Payload used when creating or updating a user recipe.
 */
export type RecipeInput = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;
