import { describe, expect, it } from 'vitest';
import { MOCK_MENU_FILLED } from '../../data';
import { removeRecipeFromSlot } from './remove-recipe-from-slot.ts';

describe('removeRecipeFromSlot', () => {
  it('удаляет существующий рецепт из слота', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = removeRecipeFromSlot(menu, 'lunch', 'recipe-1');

    expect(updated.slots.lunch).not.toContain('recipe-1');
    expect(updated.slots.lunch).toContain('recipe-2');
  });

  it('не трогает другие слоты', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = removeRecipeFromSlot(menu, 'lunch', 'recipe-1');

    expect(updated.slots.breakfast).toEqual(menu.slots.breakfast);
    expect(updated.slots.dinner).toEqual(menu.slots.dinner);
    expect(updated.slots.snack).toEqual(menu.slots.snack);
  });

  it('при удалении последнего рецепта слот становится пустым массивом', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = removeRecipeFromSlot(menu, 'breakfast', 'recipe-5');

    expect(updated.slots.breakfast).toEqual([]);
  });

  it('возвращает тот же menu, если рецепта нет в меню вообще', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = removeRecipeFromSlot(menu, 'lunch', 'recipe-7');

    expect(updated).toBe(menu);
  });

  it('возвращает тот же menu, если рецепт есть в меню, но не в этом слоте', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = removeRecipeFromSlot(menu, 'lunch', 'recipe-3'); // recipe-3 есть в dinner

    expect(updated).toBe(menu);
    expect(updated.slots.dinner).toContain('recipe-3');
  });

  it('не мутирует исходный menu', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const snapshot = structuredClone(menu);

    removeRecipeFromSlot(menu, 'lunch', 'recipe-1');

    expect(menu).toEqual(snapshot);
  });
});
