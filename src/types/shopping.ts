import type { Recipe } from './recipe';

/**
 * An item in the user's shopping list.
 */
export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
  recipeId?: string;
  recipeTitle?: string;
}

/**
 * Shared contract between Member A (ShoppingStore) and Member B (RecipeDetail).
 * Adds scaled ingredients from a recipe for the requested number of servings.
 */
export type AddFromRecipeHandler = (recipe: Recipe, servings: number) => void;
