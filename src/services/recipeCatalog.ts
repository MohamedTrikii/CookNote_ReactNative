import rawRecipes from '../../assets/data/recipes.json';
import type { Recipe } from '../types';
import { validateRecipesCatalog } from '../utils/isRecipe';

let cachedCatalog: Recipe[] | null = null;

/**
 * Loads and validates the bundled JSON recipe catalog using `isRecipe`.
 */
export function loadRecipesCatalog(): Recipe[] {
  if (!cachedCatalog) {
    cachedCatalog = validateRecipesCatalog(rawRecipes);
  }
  return cachedCatalog;
}
