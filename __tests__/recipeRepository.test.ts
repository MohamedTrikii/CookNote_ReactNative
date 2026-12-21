import { RecipeNotFoundError } from '../src/errors';
import {
  configureRecipeRepository,
  recipeRepository,
} from '../src/repositories';

describe('recipeRepository & RecipeNotFoundError (C4-C5)', () => {
  beforeEach(() => {
    configureRecipeRepository({ delayMs: 0, beforeRequest: undefined });
  });

  it('returns all recipes via getAll()', async () => {
    const recipes = await recipeRepository.getAll();
    expect(recipes.length).toBeGreaterThanOrEqual(20);
  });

  it('returns a recipe by id via getById() and throws RecipeNotFoundError for unknown id', async () => {
    const first = (await recipeRepository.getAll())[0];
    expect(first).toBeDefined();

    if (first) {
      const found = await recipeRepository.getById(first.id);
      expect(found.id).toBe(first.id);
      expect(found.title).toBe(first.title);
    }

    await expect(recipeRepository.getById('non-existent-id')).rejects.toThrow(
      RecipeNotFoundError,
    );
  });

  it('filters recipes by category via getByCategory()', async () => {
    const desserts = await recipeRepository.getByCategory('Dessert');
    expect(desserts.length).toBeGreaterThan(0);
    expect(desserts.every(r => r.category === 'Dessert')).toBe(true);
  });

  it('searches recipes by title, category, or ingredient via search()', async () => {
    const byTitle = await recipeRepository.search('tiramisu');
    expect(byTitle.some(r => r.title.toLowerCase().includes('tiramisu'))).toBe(
      true,
    );

    const byIngredient = await recipeRepository.search('mascarpone');
    expect(byIngredient.length).toBeGreaterThan(0);

    const emptyQuery = await recipeRepository.search('   ');
    const all = await recipeRepository.getAll();
    expect(emptyQuery).toHaveLength(all.length);
  });

  it('returns a valid random recipe via getRandom()', async () => {
    const random = await recipeRepository.getRandom();
    expect(random.id).toBeTruthy();
    expect(random.title).toBeTruthy();
  });

  it('propagates errors injected via configureRecipeRepository()', async () => {
    configureRecipeRepository({
      beforeRequest: () => {
        throw new Error('Simulated network error');
      },
    });

    await expect(recipeRepository.getAll()).rejects.toThrow(
      'Simulated network error',
    );
  });
});
