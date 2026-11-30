import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MOCK_MENU_EMPTY } from '../data';
import type { Recipe } from '../model/types';
import { createShoppingListState } from '../pages/shopping/shopping-list-state';
import { MenuState } from './menu-state';

const recipes: Recipe[] = [
  {
    id: 'porridge',
    title: 'Каша',
    category: 'main',
    cookingTime: 10,
    ingredients: [{ name: 'Молоко', quantity: 200, unit: 'мл' }],
  },
];

function storageStub() {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
}

beforeEach(() => storageStub());

afterEach(() => vi.unstubAllGlobals());

describe('сохранение и восстановление состояния', () => {
  it('сохраняет меню, покупки, отметки «куплено» и позиции, которые больше не нужны', () => {
    const planner = new MenuState();
    planner.add('breakfast', 'porridge');
    const shopping = createShoppingListState(planner.menu$.get(), recipes);
    const [milk] = shopping.items;
    shopping.setChecked(milk.key, true);
    shopping.addCustomItem('Хлеб', null, null);

    planner.remove('breakfast', 'porridge');
    const restoredMenu = new MenuState().menu$.get();
    const restoredShopping = createShoppingListState(restoredMenu, recipes);

    expect(restoredMenu.slots.breakfast).toEqual([]);
    expect(restoredShopping.items).toMatchObject([
      { name: 'Хлеб', source: 'custom' },
    ]);
    expect(restoredShopping.orphanedKeys).toBeInstanceOf(Set);
    expect(restoredShopping.orphanedKeys).toEqual(new Set([milk.key]));

    const stored = JSON.parse(
      localStorage.getItem('meal-planner:shopping') ?? '',
    ) as {
      checkedKeys: unknown;
      orphanedKeys: unknown;
      customItems: { name: string }[];
    };
    expect(stored.checkedKeys).toEqual([milk.key]);
    expect(stored.orphanedKeys).toEqual([milk.key]);
    expect(stored.customItems).toMatchObject([{ name: 'Хлеб' }]);

    planner.add('breakfast', 'porridge');
    const returned = createShoppingListState(
      new MenuState().menu$.get(),
      recipes,
    );
    expect(returned.orphanedKeys).toEqual(new Set());
    expect(returned.items[0]).toMatchObject({
      name: 'Молоко',
      checked: true,
    });
  });

  it('при отсутствии или порче данных начинает с пустого состояния', () => {
    expect(new MenuState().menu$.get()).toEqual(MOCK_MENU_EMPTY);

    localStorage.setItem('meal-planner:menu', '{');
    expect(new MenuState().menu$.get()).toEqual(MOCK_MENU_EMPTY);

    localStorage.setItem(
      'meal-planner:menu',
      JSON.stringify({ slots: { breakfast: [1] } }),
    );
    expect(new MenuState().menu$.get()).toEqual(MOCK_MENU_EMPTY);

    localStorage.setItem('meal-planner:shopping', '{');
    expect(createShoppingListState(MOCK_MENU_EMPTY, recipes).items).toEqual([]);

    localStorage.setItem(
      'meal-planner:shopping',
      JSON.stringify({
        checkedKeys: 'нет',
        orphanedKeys: { milk: true },
        customItems: [{ bad: true }],
      }),
    );
    const shopping = createShoppingListState(MOCK_MENU_EMPTY, recipes);
    expect(shopping.items).toEqual([]);
    expect(shopping.orphanedKeys).toEqual(new Set());
  });

  it('восстанавливает пустое меню, если сохранённые данные стёрты', () => {
    const planner = new MenuState();
    planner.add('lunch', 'porridge');
    localStorage.removeItem('meal-planner:menu');
    planner.restore();
    expect(planner.menu$.get()).toEqual(MOCK_MENU_EMPTY);
  });

  it('не прерывает работу, если localStorage недоступен', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    });

    const planner = new MenuState();
    expect(planner.menu$.get()).toEqual(MOCK_MENU_EMPTY);
    expect(() => planner.add('breakfast', 'porridge')).not.toThrow();
    expect(planner.menu$.get().slots.breakfast).toEqual(['porridge']);

    const shopping = createShoppingListState(planner.menu$.get(), recipes);
    expect(() =>
      shopping.setChecked(shopping.items[0].key, true),
    ).not.toThrow();
    expect(shopping.items[0].checked).toBe(true);
    expect(() => shopping.addCustomItem('Хлеб', null, null)).not.toThrow();
    expect(shopping.items.map(({ name }) => name)).toEqual(['Молоко', 'Хлеб']);
  });
});
