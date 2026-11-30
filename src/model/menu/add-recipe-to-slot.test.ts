import { describe, expect, it } from 'vitest';
import { MOCK_MENU_EMPTY, MOCK_MENU_FILLED } from '../../data';
import { addRecipeToSlot } from './add-recipe-to-slot.ts';

describe('addRecipeToSlot', () => {
  it('добавляет рецепт в пустой слот', () => {
    const menu = structuredClone(MOCK_MENU_EMPTY);
    const updated = addRecipeToSlot(menu, 'breakfast', 'recipe-4');

    expect(updated.slots.breakfast).toContain('recipe-4');
    expect(updated.slots.lunch).toEqual([]);
    expect(updated.slots.dinner).toEqual([]);
    expect(updated.slots.snack).toEqual([]);
  });

  it('добавляет рецепт в конец слота, в котором уже есть другие рецепты', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = addRecipeToSlot(menu, 'breakfast', 'recipe-4');

    expect(updated.slots.breakfast).toContain('recipe-4');
    expect(updated.slots.breakfast).toEqual(['recipe-5', 'recipe-4']);
  });

  it('возвращает тот же menu, если рецепт уже был добавлен в слот', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = addRecipeToSlot(menu, 'lunch', 'recipe-2');

    expect(updated).toBe(menu);
  });

  it('добавляет рецепт в другой слот, даже если он уже есть в меню', () => {
    const menu = structuredClone(MOCK_MENU_FILLED); // recipe-2 в lunch
    const updated = addRecipeToSlot(menu, 'dinner', 'recipe-2');

    expect(updated).not.toBe(menu);
    expect(updated.slots.dinner).toContain('recipe-2');
    expect(updated.slots.lunch).toContain('recipe-2');
  });

  it('не трогает другие слоты', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = addRecipeToSlot(menu, 'breakfast', 'recipe-4');

    expect(updated.slots.lunch).toEqual(menu.slots.lunch);
    expect(updated.slots.dinner).toEqual(menu.slots.dinner);
    expect(updated.slots.snack).toEqual(menu.slots.snack);
  });

  it('не мутирует исходный menu', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const snapshot = structuredClone(menu);

    addRecipeToSlot(menu, 'breakfast', 'recipe-7');

    expect(menu).toEqual(snapshot);
  });

  it('при успешном добавлении возвращает новый объект', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const updated = addRecipeToSlot(menu, 'breakfast', 'recipe-4');

    expect(updated).not.toBe(menu);
    expect(updated.slots).not.toBe(menu.slots);
  });
});
