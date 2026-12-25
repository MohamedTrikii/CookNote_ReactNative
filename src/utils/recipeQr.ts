import { RecipeNotFoundError } from '../errors/RecipeNotFoundError';
import type { Recipe } from '../types';

export const RECIPE_QR_PREFIX = 'cooknote://recipe/';

/** Message shown when the QR code is not a CookNote recipe link. */
export const INVALID_RECIPE_QR =
  "Ce QR code n'est pas une recette CookNote (cooknote://recipe/…).";

/** Returns the id of a `cooknote://recipe/{id}` link, or null for anything else. */
export function parseRecipeQr(value: string): string | null {
  const text = value.trim();
  if (!text.startsWith(RECIPE_QR_PREFIX)) {
    return null;
  }
  const id = text.slice(RECIPE_QR_PREFIX.length);
  return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

/**
 * Finds the recipe of a scanned QR code.
 * Throws an Error for a QR code that is not a recipe link,
 * and a RecipeNotFoundError for an unknown id.
 */
export function resolveScannedRecipe(
  value: string,
  getRecipe: (id: string) => Recipe | undefined,
): Recipe {
  const id = parseRecipeQr(value);
  if (id === null) {
    throw new Error(INVALID_RECIPE_QR);
  }
  const recipe = getRecipe(id);
  if (!recipe) {
    throw new RecipeNotFoundError(id);
  }
  return recipe;
}

/** A catalog recipe, or a custom recipe of the connected user only (D7). */
export function findRecipeForUser(
  id: string,
  catalogRecipes: readonly Recipe[],
  customRecipes: readonly Recipe[],
  userId: string | undefined,
): Recipe | undefined {
  return (
    customRecipes.find(
      recipe => recipe.id === id && recipe.createdBy === userId,
    ) ?? catalogRecipes.find(recipe => recipe.id === id)
  );
}
