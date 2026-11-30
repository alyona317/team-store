import { describe, expect, it } from 'vitest';
import { MOCK_MENU_EMPTY, MOCK_MENU_FILLED } from '../../data';
import { findSlotsForRecipe } from './find-slots-for-recipe.ts';

describe('findSlotsForRecipe', () => {
  it('если рецепт есть в одном слоте - возвращает массив из одного элемента', () => {
    const slots = findSlotsForRecipe(MOCK_MENU_FILLED, 'recipe-5');
    expect(slots).toEqual(['breakfast']);
  });

  it('если рецепт в двух слотах - возвращает массив, который содержит оба слота', () => {
    const slots = findSlotsForRecipe(MOCK_MENU_FILLED, 'recipe-1');
    expect(slots).toEqual(['lunch', 'dinner']);
  });

  it('если рецепта нет в меню - возвращает пустой массив', () => {
    expect(findSlotsForRecipe(MOCK_MENU_FILLED, 'recipe-7')).toEqual([]);
  });

  it('возвращает пустой массив для пустого меню', () => {
    expect(findSlotsForRecipe(MOCK_MENU_EMPTY, 'recipe-1')).toEqual([]);
  });

  it('возвращает слоты в распорядке дня, а не в порядке вставки', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);

    menu.slots = {
      snack: menu.slots.snack,
      dinner: menu.slots.dinner,
      lunch: menu.slots.lunch,
      breakfast: menu.slots.breakfast,
    };

    expect(findSlotsForRecipe(menu, 'recipe-1')).toEqual(['lunch', 'dinner']);
  });

  it('не мутирует исходный menu', () => {
    const menu = structuredClone(MOCK_MENU_FILLED);
    const snapshot = structuredClone(menu);

    findSlotsForRecipe(menu, 'recipe-2');

    expect(menu).toEqual(snapshot);
  });
});
