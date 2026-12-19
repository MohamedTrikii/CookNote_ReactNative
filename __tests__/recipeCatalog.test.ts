import rawRecipes from '../assets/data/recipes.json';
import { loadRecipesCatalog } from '../src/services/recipeCatalog';
import { CATEGORIES } from '../src/types';
import { isRecipe, validateRecipesCatalog } from '../src/utils/isRecipe';

describe('Recipes catalog & isRecipe validation (C2-C3)', () => {
  it('validates all recipes in assets/data/recipes.json', () => {
    const catalog = loadRecipesCatalog();

    expect(Array.isArray(rawRecipes)).toBe(true);
    expect(catalog.length).toBeGreaterThanOrEqual(20);
    expect(catalog.length).toBe(rawRecipes.length);
  });

  it('covers all 5 categories in the catalog', () => {
    const catalog = loadRecipesCatalog();
    const presentCategories = new Set(catalog.map(recipe => recipe.category));

    for (const category of CATEGORIES) {
      expect(presentCategories.has(category)).toBe(true);
    }
  });

  it('rejects invalid recipe objects with isRecipe', () => {
    expect(isRecipe(null)).toBe(false);
    expect(isRecipe({})).toBe(false);
    expect(
      isRecipe({
        id: 'bad-1',
        title: 'Incomplete',
        category: 'UnknownCategory',
      }),
    ).toBe(false);
  });

  it('filters invalid entries in validateRecipesCatalog and throws on non-array', () => {
    expect(() => validateRecipesCatalog({ invalid: true })).toThrow();
    const validSample = loadRecipesCatalog()[0];
    const result = validateRecipesCatalog([validSample, { id: 'broken' }]);
    expect(validSample).toBeDefined();
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe(validSample?.id);
  });
});
