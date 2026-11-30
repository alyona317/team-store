import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Menu, Recipe } from '../../model/types';
import { MenuState } from '../../state/menu-state';
import {
  createShoppingListState,
  transferMenuToShoppingList,
} from './shopping-list-state';

const emptyMenu: Menu = {
  slots: { breakfast: [], lunch: [], dinner: [], snack: [] },
};
const recipes: Recipe[] = [
  {
    id: 'porridge',
    title: 'Каша',
    category: 'main',
    cookingTime: 10,
    ingredients: [{ name: 'Молоко', quantity: 200, unit: 'мл' }],
  },
];

beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  localStorage.setItem('meal-planner:menu', JSON.stringify(emptyMenu));
});

afterEach(() => vi.unstubAllGlobals());

describe('синхронизация списка покупок с планером', () => {
  it('восстанавливает меню, пересчитывает количество и сохраняет отметки и ручные позиции', () => {
    const planner = new MenuState();
    planner.add('breakfast', 'porridge');

    const reopenedPlanner = new MenuState();
    const shopping = createShoppingListState(
      reopenedPlanner.menu$.get(),
      recipes,
    );
    const [milk] = shopping.items;
    expect(milk.quantity).toBe(200);
    shopping.setChecked(milk.key, true);
    shopping.addCustomItem('Хлеб', null, null);

    reopenedPlanner.add('dinner', 'porridge');
    shopping.updateMenu(reopenedPlanner.menu$.get());
    expect(shopping.recipeCount).toBe(2);
    expect(shopping.items[0]).toMatchObject({ quantity: 400, checked: true });

    const reopenedShopping = createShoppingListState(
      new MenuState().menu$.get(),
      recipes,
    );
    reopenedShopping.addCustomItem('Чай', 1, 'уп.');
    expect(reopenedShopping.items).toMatchObject([
      { name: 'Молоко', quantity: 400, checked: true },
      { name: 'Хлеб' },
      { name: 'Чай' },
    ]);

    reopenedPlanner.remove('breakfast', 'porridge');
    reopenedPlanner.remove('dinner', 'porridge');
    const shoppingAfterRemoval = createShoppingListState(
      new MenuState().menu$.get(),
      recipes,
    );
    expect(shoppingAfterRemoval.recipeCount).toBe(0);
    expect(shoppingAfterRemoval.items.map(({ name }) => name)).toEqual([
      'Хлеб',
      'Чай',
    ]);
  });

  it('сохраняет удаление ингредиента и очистку купленных позиций', () => {
    const planner = new MenuState();
    planner.add('breakfast', 'porridge');
    const menu = planner.menu$.get();
    const shopping = createShoppingListState(menu, recipes);
    shopping.removeItem(shopping.items[0].key);
    shopping.addCustomItem('Хлеб', null, null);
    shopping.setChecked(shopping.items[0].key, true);
    shopping.clearPurchased();

    expect(createShoppingListState(menu, recipes).items).toEqual([]);
    expect(new MenuState().menu$.get()).toEqual(menu);
  });

  it('переносит меню дня в список покупок и возвращает удалённые ингредиенты', () => {
    const catalog: Recipe[] = [
      ...recipes,
      {
        id: 'salad',
        title: 'Салат',
        category: 'salad',
        cookingTime: 5,
        ingredients: [{ name: 'Огурец', quantity: 1, unit: 'шт' }],
      },
    ];
    const planner = new MenuState();
    planner.add('breakfast', 'porridge');
    const shopping = createShoppingListState(planner.menu$.get(), catalog);
    shopping.removeItem(shopping.items[0].key);
    shopping.addCustomItem('Хлеб', null, null);
    shopping.setChecked(shopping.items[0].key, true);

    planner.add('lunch', 'salad');
    transferMenuToShoppingList(planner.menu$.get());

    const reopened = createShoppingListState(emptyMenu, catalog);
    expect(reopened.recipeCount).toBe(2);
    expect(reopened.items).toMatchObject([
      { name: 'Молоко', quantity: 200, source: 'menu', checked: false },
      { name: 'Огурец', quantity: 1, source: 'menu', checked: false },
      { name: 'Хлеб', source: 'custom', checked: true },
    ]);
  });
});

it('объединяет сохранённые и новые добавки с одинаковым названием и единицей', () => {
  localStorage.setItem(
    'meal-planner:shopping',
    JSON.stringify({
      customItems: [1, 2].map((quantity) => ({
        key: `custom-${quantity}`,
        name: 'рыба',
        quantity,
        unit: null,
        source: 'custom',
        checked: false,
      })),
    }),
  );
  const shopping = createShoppingListState(emptyMenu, recipes);
  expect(shopping.items).toMatchObject([{ quantity: 3 }]);

  shopping.addCustomItem(' Рыба ', 2, null);
  shopping.addCustomItem('рыба', 1, 'кг');
  expect(shopping.items).toMatchObject([
    { quantity: 5, unit: null },
    { quantity: 1, unit: 'кг' },
  ]);

  shopping.setChecked(shopping.items[0].key, true);
  shopping.addCustomItem('рыба', 2, null);
  expect(shopping.items).toHaveLength(3);
  shopping.setChecked(shopping.items[0].key, false);
  expect(createShoppingListState(emptyMenu, recipes).items).toMatchObject([
    { quantity: 1, unit: 'кг' },
    { quantity: 7, unit: null, checked: false },
  ]);
});
