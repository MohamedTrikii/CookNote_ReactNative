import type { ShoppingItem } from '../types';

export interface MergedShoppingItem extends ShoppingItem {
  /** Ids of the original items added together in this line. */
  itemIds: string[];
}

const normalize = (text: string) => text.trim().toLowerCase();

/**
 * Adds up identical ingredients: same name and same unit (X2).
 * Checked and unchecked items stay on two lines, so what is already bought
 * is never mixed with what is left to buy.
 */
export function mergeShoppingItems(
  items: readonly ShoppingItem[],
): MergedShoppingItem[] {
  const merged = new Map<string, MergedShoppingItem>();

  for (const item of items) {
    const key = JSON.stringify([
      normalize(item.name),
      normalize(item.unit),
      item.checked,
    ]);
    const line = merged.get(key);
    if (line) {
      // Rounded like scaleQuantity, to avoid 0.1 + 0.2 = 0.30000000000000004
      line.quantity = Math.round((line.quantity + item.quantity) * 100) / 100;
      line.itemIds.push(item.id);
    } else {
      merged.set(key, { ...item, itemIds: [item.id] });
    }
  }

  return [...merged.values()];
}
