import {
  validateIngredient,
  validateRecipeInput,
} from '../src/utils/validators';

describe('validators utilities (C7)', () => {
  it('validates a complete recipe input as valid', () => {
    const result = validateRecipeInput({
      title: 'Crêpes Bretonnes',
      description: 'De délicieuses crêpes fines et dorées pour le goûter.',
      category: 'Dessert',
      difficulty: 'easy',
      prepTime: 10,
      cookTime: 20,
      servings: 4,
      ingredients: [{ name: 'Farine', quantity: 250, unit: 'g' }],
      steps: ['Mélanger la farine et les œufs.'],
      imageUri: 'https://example.com/crepes.jpg',
    });

    expect(result.isValid).toBe(true);
    expect(Object.keys(result.errors)).toHaveLength(0);
  });

  it('returns field errors for invalid recipe input', () => {
    const result = validateRecipeInput({
      title: 'Ab',
      description: 'Court',
      prepTime: -5,
      servings: 0,
      ingredients: [],
      steps: ['   '],
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.title).toBeDefined();
    expect(result.errors.description).toBeDefined();
    expect(result.errors.category).toBeDefined();
    expect(result.errors.difficulty).toBeDefined();
    expect(result.errors.prepTime).toBeDefined();
    expect(result.errors.servings).toBeDefined();
    expect(result.errors.ingredients).toBeDefined();
    expect(result.errors.steps).toBeDefined();
  });

  it('validates individual ingredients', () => {
    expect(
      validateIngredient({ name: 'Sucre', quantity: 50, unit: 'g' }),
    ).toBeNull();
    expect(
      validateIngredient({ name: '', quantity: 50, unit: 'g' }),
    ).not.toBeNull();
    expect(
      validateIngredient({ name: 'Sucre', quantity: 0, unit: 'g' }),
    ).not.toBeNull();
  });
});
