import type { Ingredient, RecipeInput } from '../types';
import { isCategory, isDifficulty } from './isRecipe';

export interface RecipeValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

/**
 * Validates that a text field is non-empty and meets an optional minimum length.
 */
export function validateRequiredText(
  value: string | undefined,
  fieldLabel: string,
  minLength = 1,
): string | null {
  const trimmed = value?.trim() ?? '';
  if (trimmed.length === 0) {
    return `${fieldLabel} est requis.`;
  }
  if (trimmed.length < minLength) {
    return `${fieldLabel} doit contenir au moins ${minLength} caractères.`;
  }
  return null;
}

/**
 * Validates that a number is finite and strictly greater than 0.
 */
export function validatePositiveNumber(
  value: number | undefined,
  fieldLabel: string,
): string | null {
  if (value === undefined || !Number.isFinite(value) || value <= 0) {
    return `${fieldLabel} doit être un nombre supérieur à 0.`;
  }
  return null;
}

/**
 * Validates that a number is finite and greater than or equal to 0.
 */
export function validateNonNegativeNumber(
  value: number | undefined,
  fieldLabel: string,
): string | null {
  if (value === undefined || !Number.isFinite(value) || value < 0) {
    return `${fieldLabel} doit être un nombre positif ou nul.`;
  }
  return null;
}

/**
 * Validates a single ingredient entry. Returns an error message or `null` if valid.
 */
export function validateIngredient(
  ingredient: Partial<Ingredient>,
): string | null {
  const nameError = validateRequiredText(ingredient.name, "Le nom de l'ingrédient");
  if (nameError) {
    return nameError;
  }

  const quantityError = validatePositiveNumber(
    ingredient.quantity,
    'La quantité',
  );
  if (quantityError) {
    return quantityError;
  }

  const unitError = validateRequiredText(ingredient.unit, "L'unité");
  if (unitError) {
    return unitError;
  }

  return null;
}

/**
 * Validates a complete recipe form payload before creating or updating a recipe.
 */
export function validateRecipeInput(
  input: Partial<RecipeInput>,
): RecipeValidationResult {
  const errors: Record<string, string> = {};

  const titleError = validateRequiredText(input.title, 'Le titre', 3);
  if (titleError) {
    errors.title = titleError;
  }

  const descriptionError = validateRequiredText(
    input.description,
    'La description',
    10,
  );
  if (descriptionError) {
    errors.description = descriptionError;
  }

  if (!isCategory(input.category)) {
    errors.category = 'Veuillez sélectionner une catégorie valide.';
  }

  if (!isDifficulty(input.difficulty)) {
    errors.difficulty = 'Veuillez sélectionner une difficulté valide.';
  }

  const prepError = validateNonNegativeNumber(
    input.prepTime,
    'Le temps de préparation',
  );
  if (prepError) {
    errors.prepTime = prepError;
  }

  const cookError = validateNonNegativeNumber(
    input.cookTime,
    'Le temps de cuisson',
  );
  if (cookError) {
    errors.cookTime = cookError;
  }

  const servingsError = validatePositiveNumber(
    input.servings,
    'Le nombre de portions',
  );
  if (servingsError) {
    errors.servings = servingsError;
  }

  if (!input.ingredients || input.ingredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins un ingrédient.';
  } else {
    const firstInvalid = input.ingredients
      .map(validateIngredient)
      .find((err): err is string => err !== null);
    if (firstInvalid) {
      errors.ingredients = firstInvalid;
    }
  }

  if (
    !input.steps ||
    input.steps.length === 0 ||
    input.steps.some(step => step.trim().length === 0)
  ) {
    errors.steps = 'Ajoutez au moins une étape de préparation valide.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
