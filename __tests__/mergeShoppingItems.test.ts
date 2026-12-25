import type { ShoppingItem } from '../src/types';
import { mergeShoppingItems } from '../src/utils/mergeShoppingItems';

const item = (
  id: string,
  name: string,
  quantity: number,
  unit: string,
  checked = false,
): ShoppingItem => ({ id, name, quantity, unit, checked });

describe('mergeShoppingItems (X2)', () => {
  it('adds up the same name and unit, ignoring case and spaces', () => {
    const merged = mergeShoppingItems([
      item('1', 'Beurre', 20, 'g'),
      item('2', 'Sel', 5, 'g'),
      item('3', ' beurre ', 150, 'G'),
    ]);

    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({
      name: 'Beurre',
      quantity: 170,
      unit: 'g',
      itemIds: ['1', '3'],
    });
    expect(merged[1]).toMatchObject({ name: 'Sel', itemIds: ['2'] });
  });

  it('keeps different units on separate lines', () => {
    const merged = mergeShoppingItems([
      item('1', 'Lait', 200, 'ml'),
      item('2', 'Lait', 1, 'l'),
    ]);
    expect(merged.map(line => line.quantity)).toEqual([200, 1]);
  });

  it('keeps checked items apart from the ones left to buy', () => {
    const merged = mergeShoppingItems([
      item('1', 'Beurre', 20, 'g', true),
      item('2', 'Beurre', 150, 'g'),
    ]);
    expect(merged.map(line => [line.quantity, line.checked])).toEqual([
      [20, true],
      [150, false],
    ]);
  });

  it('rounds decimals and does not change the original items', () => {
    const items = [item('1', 'Sel', 0.1, 'g'), item('2', 'Sel', 0.2, 'g')];
    expect(mergeShoppingItems(items)[0]?.quantity).toBe(0.3);
    expect(items.map(entry => entry.quantity)).toEqual([0.1, 0.2]);
  });

  it('returns an empty list when there is nothing to buy', () => {
    expect(mergeShoppingItems([])).toEqual([]);
  });
});
