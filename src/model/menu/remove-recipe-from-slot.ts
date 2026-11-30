import type { MealSlot, Menu } from '../types.ts';

export function removeRecipeFromSlot(
  _menu: Menu,
  _slot: MealSlot,
  _recipeId: string,
): Menu {
  throw new Error('removeRecipeFromSlot: not implemented');
}
