/**
 * Typed error thrown when a requested recipe ID cannot be found.
 */
export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable : "${recipeId}".`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
    Object.setPrototypeOf(this, RecipeNotFoundError.prototype);
  }
}
