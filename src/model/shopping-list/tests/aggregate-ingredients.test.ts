import { describe, expect, it } from 'vitest';
import type { Ingredient, Menu, Recipe } from '../../types';
import { aggregateIngredients } from '../aggregate-ingredients';

function makeRecipe(id: string, ingredients: Ingredient[]): Recipe {
  return { id, title: id, category: 'main', cookingTime: 10, ingredients };
}

function makeMenu(slots: Partial<Menu['slots']> = {}): Menu {
  return {
    slots: { breakfast: [], lunch: [], dinner: [], snack: [], ...slots },
  };
}

const milk = { name: 'Молоко', quantity: 200, unit: 'мл' };
const porridge = makeRecipe('porridge', [milk]);

describe('aggregateIngredients', () => {
  it('возвращает пустой список для пустого меню', () => {
    expect(aggregateIngredients(makeMenu(), [porridge])).toEqual([]);
  });

  it('пропускает неизвестные рецепты и рецепты без ингредиентов', () => {
    const empty = makeRecipe('empty', []);
    const menu = makeMenu({ lunch: ['missing', empty.id, porridge.id] });

    expect(aggregateIngredients(menu, [empty, porridge])).toEqual([
      {
        ...milk,
        key: 'молоко::мл',
        source: 'menu',
        checked: false,
      },
    ]);
  });

  it('суммирует ингредиенты по нормализованному названию и единице', () => {
    const tea = makeRecipe('tea', [
      { name: ' молоко ', quantity: 50, unit: 'мл' },
      { name: 'Молоко', quantity: 1, unit: 'л' },
    ]);
    const menu = makeMenu({ breakfast: [porridge.id], snack: [tea.id] });

    expect(aggregateIngredients(menu, [porridge, tea])).toEqual([
      {
        ...milk,
        key: 'молоко::мл',
        quantity: 250,
        source: 'menu',
        checked: false,
      },
      {
        name: 'Молоко',
        key: 'молоко::л',
        quantity: 1,
        unit: 'л',
        source: 'menu',
        checked: false,
      },
    ]);
  });

  it('учитывает рецепт в каждом слоте и сохраняет исходное количество ингредиента', () => {
    const menu = makeMenu({
      breakfast: [porridge.id],
      dinner: [porridge.id],
    });

    expect(aggregateIngredients(menu, [porridge])).toMatchObject([
      { quantity: 400 },
    ]);
    expect(porridge.ingredients).toEqual([
      { name: 'Молоко', quantity: 200, unit: 'мл' },
    ]);
  });

  it.each([
    [null, 2],
    [2, null],
  ])(
    'сохраняет количество «по вкусу» при объединении %s и %s',
    (first, second) => {
      const soup = makeRecipe('soup', [
        { name: 'Соль', quantity: first, unit: null },
      ]);
      const salad = makeRecipe('salad', [
        { name: 'соль', quantity: second, unit: null },
      ]);
      const menu = makeMenu({ lunch: [soup.id, salad.id] });

      expect(aggregateIngredients(menu, [soup, salad])).toMatchObject([
        { key: 'соль::', quantity: null, unit: null },
      ]);
    },
  );
});
