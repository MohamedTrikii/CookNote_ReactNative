import type { Ingredient } from '../types';

/**
 * Scales an ingredient quantity proportionally from `baseServings` to `targetServings`.
 * Rounds to 2 decimal places to avoid floating-point noise.
 */
export function scaleQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new RangeError('La quantité doit être un nombre positif ou nul.');
  }
  if (!Number.isFinite(baseServings) || baseServings <= 0) {
    throw new RangeError(
      'Le nombre de portions de base doit être strictement positif.',
    );
  }
  if (!Number.isFinite(targetServings) || targetServings <= 0) {
    throw new RangeError(
      'Le nombre de portions cible doit être strictement positif.',
    );
  }

  const scaled = (quantity * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

/**
 * Returns a new array of ingredients with quantities scaled to `targetServings`.
 */
export function scaleIngredients(
  ingredients: readonly Ingredient[],
  baseServings: number,
  targetServings: number,
): Ingredient[] {
  return ingredients.map(ingredient => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, baseServings, targetServings),
  }));
}

/**
 * Formats a numeric quantity cleanly without trailing zeroes.
 */
export function formatQuantity(quantity: number): string {
  const rounded = Math.round(quantity * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}
