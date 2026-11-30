import type { MealSlot, Menu } from '../types.ts';

/**
 * Удаляет рецепт из указанного слота меню.
 *
 * @param menu - текущее состояние меню
 * @param slot - слот, из которого удаляется рецепт
 * @param recipeId - идентификатор удаляемого рецепта
 *
 * @returns новое меню без рецепта в слоте; или исходное `menu`,
 *   если рецепта там не было
 */
export function removeRecipeFromSlot(
  menu: Menu,
  slot: MealSlot,
  recipeId: string,
): Menu {
  const slotRecipes = menu.slots[slot];

  if (!slotRecipes.includes(recipeId)) {
    return menu;
  }

  return {
    slots: {
      ...menu.slots,
      [slot]: slotRecipes.filter((id) => id !== recipeId),
    },
  };
}
