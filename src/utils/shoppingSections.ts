import type { ShoppingItem } from '../types';

export interface ShoppingSection {
  /** Recipe id, or `other` for items without a recipe. */
  key: string;
  title: string;
  data: ShoppingItem[];
}

export const OTHER_SECTION_TITLE = 'Autres articles';

/**
 * Groups the shopping list by recipe for a SectionList ({ title, data }).
 * Sections keep the order in which their recipe was first added.
 */
export function groupShoppingByRecipe(
  items: readonly ShoppingItem[],
): ShoppingSection[] {
  const sections = new Map<string, ShoppingSection>();

  for (const item of items) {
    const key = item.recipeId ?? 'other';
    const section = sections.get(key);
    if (section) {
      section.data.push(item);
    } else {
      sections.set(key, {
        key,
        title: item.recipeTitle ?? OTHER_SECTION_TITLE,
        data: [item],
      });
    }
  }

  return [...sections.values()];
}
