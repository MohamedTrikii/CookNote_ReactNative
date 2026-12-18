import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Ingredient,
  type Recipe,
} from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

/**
 * Type guard checking whether `value` is a valid `Category`.
 */
export function isCategory(value: unknown): value is Category {
  return (
    typeof value === 'string' &&
    (CATEGORIES as readonly string[]).includes(value)
  );
}

/**
 * Type guard checking whether `value` is a valid `Difficulty`.
 */
export function isDifficulty(value: unknown): value is Difficulty {
  return (
    typeof value === 'string' &&
    (DIFFICULTIES as readonly string[]).includes(value)
  );
}

/**
 * Type guard checking whether `value` is a valid `Ingredient`.
 */
export function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) {
    return false;
  }

  if (value.id !== undefined && !isNonEmptyString(value.id)) {
    return false;
  }

  return (
    isNonEmptyString(value.name) &&
    isPositiveNumber(value.quantity) &&
    isNonEmptyString(value.unit)
  );
}

/**
 * Runtime type guard validating that an unknown JSON value conforms to `Recipe`.
 */
export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }

  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.title) ||
    !isNonEmptyString(value.description) ||
    !isCategory(value.category) ||
    !isDifficulty(value.difficulty) ||
    !isFiniteNonNegativeNumber(value.prepTime) ||
    !isFiniteNonNegativeNumber(value.cookTime) ||
    !isPositiveNumber(value.servings) ||
    !isNonEmptyString(value.imageUri)
  ) {
    return false;
  }

  if (
    !Array.isArray(value.ingredients) ||
    value.ingredients.length === 0 ||
    !value.ingredients.every(isIngredient)
  ) {
    return false;
  }

  if (
    !Array.isArray(value.steps) ||
    value.steps.length === 0 ||
    !value.steps.every(isNonEmptyString)
  ) {
    return false;
  }

  if (value.createdBy !== undefined && !isNonEmptyString(value.createdBy)) {
    return false;
  }
  if (value.createdAt !== undefined && !isNonEmptyString(value.createdAt)) {
    return false;
  }
  if (value.updatedAt !== undefined && !isNonEmptyString(value.updatedAt)) {
    return false;
  }

  return true;
}

/**
 * Validates raw JSON data and returns all entries that pass `isRecipe`.
 * Throws if the top-level value is not an array.
 */
export function validateRecipesCatalog(data: unknown): Recipe[] {
  if (!Array.isArray(data)) {
    throw new Error('Invalid recipes catalog: expected an array.');
  }

  return data.filter(isRecipe);
}
