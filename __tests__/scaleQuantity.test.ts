import {
  formatQuantity,
  scaleIngredients,
  scaleQuantity,
} from '../src/utils/scaleQuantity';

describe('scaleQuantity utilities (C7)', () => {
  it('scales quantities proportionally and rounds to 2 decimals', () => {
    expect(scaleQuantity(200, 4, 2)).toBe(100);
    expect(scaleQuantity(200, 4, 6)).toBe(300);
    expect(scaleQuantity(100, 3, 2)).toBe(66.67);
    expect(scaleQuantity(0, 4, 8)).toBe(0);
  });

  it('throws RangeError for invalid servings or negative quantity', () => {
    expect(() => scaleQuantity(-10, 4, 2)).toThrow(RangeError);
    expect(() => scaleQuantity(100, 0, 2)).toThrow(RangeError);
    expect(() => scaleQuantity(100, 4, 0)).toThrow(RangeError);
  });

  it('scales a list of ingredients immutably', () => {
    const ingredients = [
      { name: 'Farine', quantity: 250, unit: 'g' },
      { name: 'Œufs', quantity: 2, unit: 'pièces' },
    ];
    const scaled = scaleIngredients(ingredients, 2, 5);

    expect(scaled[0]?.quantity).toBe(625);
    expect(scaled[1]?.quantity).toBe(5);
    expect(ingredients[0]?.quantity).toBe(250);
  });

  it('formats quantities cleanly', () => {
    expect(formatQuantity(2)).toBe('2');
    expect(formatQuantity(1.5)).toBe('1.5');
    expect(formatQuantity(0.3333)).toBe('0.33');
  });
});
