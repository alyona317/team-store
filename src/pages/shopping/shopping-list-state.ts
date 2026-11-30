import { aggregateIngredients } from '../../model/shopping-list/aggregate-ingredients';
import type { Menu, Recipe, ShoppingItem } from '../../model/types';
import { readLocalStorage, writeLocalStorage } from '../../state/local-storage';

const storageKey = 'meal-planner:shopping';

function isCustomItem(value: unknown): value is ShoppingItem {
  if (!value || typeof value !== 'object') return false;

  const item = value as Partial<ShoppingItem>;
  return (
    item.source === 'custom' &&
    typeof item.key === 'string' &&
    /^custom-\d+$/.test(item.key) &&
    typeof item.name === 'string' &&
    typeof item.checked === 'boolean' &&
    (item.quantity === null ||
      (typeof item.quantity === 'number' &&
        Number.isFinite(item.quantity) &&
        item.quantity > 0)) &&
    (item.unit === null || typeof item.unit === 'string')
  );
}

function readKeys(value: unknown): Set<string> {
  return new Set(
    Array.isArray(value) ? value.filter((key) => typeof key === 'string') : [],
  );
}

export function createShoppingListState(initialMenu: Menu, recipes: Recipe[]) {
  const stored = readLocalStorage(storageKey) as
    | {
        customItems?: unknown;
        checkedKeys?: unknown;
        removedKeys?: unknown;
      }
    | null
    | undefined;
  const customItems = new Map(
    (Array.isArray(stored?.customItems) ? stored.customItems : [])
      .filter(isCustomItem)
      .map((item) => [item.key, item]),
  );
  const checkedKeys = readKeys(stored?.checkedKeys);
  const removedKeys = readKeys(stored?.removedKeys);
  const recipeIds = new Set(recipes.map(({ id }) => id));
  let menu = initialMenu;
  let menuItems = aggregateIngredients(menu, recipes);
  let nextCustomId = 0;

  function save() {
    writeLocalStorage(storageKey, {
      customItems: Array.from(customItems.values()),
      checkedKeys: Array.from(checkedKeys),
      removedKeys: Array.from(removedKeys),
    });
  }

  function remove(key: string) {
    if (
      !customItems.delete(key) &&
      menuItems.some((item) => item.key === key)
    ) {
      removedKeys.add(key);
      checkedKeys.delete(key);
    }
  }

  return {
    updateMenu(nextMenu: Menu) {
      menu = nextMenu;
      menuItems = aggregateIngredients(menu, recipes);
    },
    get recipeCount() {
      return Object.values(menu.slots)
        .flat()
        .filter((id) => recipeIds.has(id)).length;
    },
    get items() {
      return [
        ...menuItems
          .filter((item) => !removedKeys.has(item.key))
          .map((item) => ({ ...item, checked: checkedKeys.has(item.key) })),
        ...customItems.values(),
      ];
    },
    get summary() {
      const items = this.items;
      const purchased = items.filter((item) => item.checked).length;
      return { remaining: items.length - purchased, purchased };
    },
    addCustomItem(name: string, quantity: number | null, unit: string | null) {
      const trimmedName = name.trim();
      if (
        !trimmedName ||
        (quantity !== null && (!Number.isFinite(quantity) || quantity <= 0))
      ) {
        return false;
      }

      let key = `custom-${nextCustomId++}`;
      while (customItems.has(key)) key = `custom-${nextCustomId++}`;
      customItems.set(key, {
        key,
        name: trimmedName,
        quantity,
        unit: unit?.trim() || null,
        source: 'custom',
        checked: false,
      });
      save();
      return true;
    },
    setChecked(key: string, checked: boolean) {
      const customItem = customItems.get(key);
      if (customItem) {
        customItem.checked = checked;
      } else if (
        menuItems.some((item) => item.key === key) &&
        !removedKeys.has(key)
      ) {
        if (checked) checkedKeys.add(key);
        else checkedKeys.delete(key);
      }
      save();
    },
    removeItem(key: string) {
      remove(key);
      save();
    },
    clearPurchased() {
      for (const item of this.items) {
        if (item.checked) remove(item.key);
      }
      save();
    },
  };
}
