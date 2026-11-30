import { MEAL_SLOTS, type MealSlot, type Menu } from '../types.ts';

/**
 * Находит все слоты меню, в которых присутствует указанный рецепт.
 *
 * Рецепт может быть добавлен более чем в один слот (например, Борщ
 * и на обед, и на ужин), поэтому функция возвращает массив.
 *
 * Порядок результата фиксирован константой MEAL_SLOTS:
 * `breakfast → lunch → dinner → snack` — независимо от того, в каком
 * порядке слоты были записаны в объекте `menu.slots`.
 *
 * Функция не мутирует входной `menu`; возвращаемый массив создаётся заново.
 *
 * @param menu - текущее состояние меню
 * @param recipeId - идентификатор рецепта
 *
 * @returns массив слотов, где найден рецепт; пустой массив, если
 *   рецепта нет ни в одном слоте
 */
export function findSlotsForRecipe(menu: Menu, recipeId: string): MealSlot[] {
  const slots: MealSlot[] = [];

  for (const slot of MEAL_SLOTS) {
    if (menu.slots[slot].includes(recipeId)) {
      slots.push(slot);
    }
  }

  return slots;
}
