import type { MealSlot, Menu } from '../types.ts';

/**
 * Добавляет рецепт в указанный слот меню.
 *
 * @param menu - текущее состояние меню
 * @param slot - слот, в который добавляется рецепт
 * @param recipeId - идентификатор добавляемого рецепта
 *
 * @returns новое меню с рецептом в слоте; или исходное `menu`,
 *   если рецепт там уже был
 */
export function addRecipeToSlot(
  menu: Menu,
  slot: MealSlot,
  recipeId: string,
): Menu {
  const selectedSlot = menu.slots[slot];
  if (selectedSlot.includes(recipeId)) return menu;

  return {
    slots: {
      ...menu.slots,
      [slot]: [...selectedSlot, recipeId],
    },
  };
}
