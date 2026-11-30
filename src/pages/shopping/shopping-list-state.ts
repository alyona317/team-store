import { aggregateIngredients } from '../../model/shopping-list/aggregate-ingredients';
import { makeItemKey } from '../../model/shopping-list/make-item-key';
import type { Menu, Recipe, ShoppingItem } from '../../model/types';
import { readLocalStorage, writeLocalStorage } from '../../state/local-storage';
import { isMenu } from '../../state/menu-state';

const storageKey = 'meal-planner:shopping';

type StoredShoppingList = {
  customItems?: unknown;
  checkedKeys?: unknown;
  removedKeys?: unknown;
  orphanedKeys?: unknown;
  menuItemKeys?: unknown;
  menu?: unknown;
};

function readStored(): StoredShoppingList | undefined {
  const stored = readLocalStorage(storageKey);
  if (!stored || typeof stored !== 'object') return undefined;
  return stored;
}

/** Запоминает меню дня как источник списка покупок. Удалённые ингредиенты возвращаются в список. */
export function transferMenuToShoppingList(menu: Menu): void {
  const stored = readStored();
  writeLocalStorage(storageKey, {
    menu,
    customItems: Array.isArray(stored?.customItems) ? stored.customItems : [],
    checkedKeys: Array.isArray(stored?.checkedKeys) ? stored.checkedKeys : [],
    removedKeys: [],
    orphanedKeys: Array.isArray(stored?.orphanedKeys)
      ? stored.orphanedKeys
      : [],
    menuItemKeys: Array.isArray(stored?.menuItemKeys)
      ? stored.menuItemKeys
      : [],
  });
}

function sameKeys(left: Set<string>, right: Set<string>): boolean {
  if (left.size !== right.size) return false;

  for (const key of left) {
    if (!right.has(key)) return false;
  }

  return true;
}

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
  const stored = readStored();
  const snapshot = isMenu(stored?.menu) ? stored.menu : undefined;
  const customItems = new Map<string, ShoppingItem>();
  const storedItems = Array.isArray(stored?.customItems)
    ? stored.customItems.filter(isCustomItem)
    : [];
  for (const item of storedItems) mergeCustomItem(item);

  const checkedKeys = readKeys(stored?.checkedKeys);
  const removedKeys = readKeys(stored?.removedKeys);
  const orphanedKeys = readKeys(stored?.orphanedKeys);
  const knownMenuItemKeys = readKeys(stored?.menuItemKeys);
  const recipeIds = new Set(recipes.map(({ id }) => id));
  let menu = snapshot ?? initialMenu;
  const menuIsSnapshot = snapshot !== undefined;
  let menuItems = aggregateIngredients(menu, recipes);
  let nextCustomId = 0;

  const orphanedBefore = new Set(orphanedKeys);
  const keysBefore = new Set(knownMenuItemKeys);
  reconcileOrphans();
  if (
    !sameKeys(orphanedKeys, orphanedBefore) ||
    !sameKeys(knownMenuItemKeys, keysBefore)
  ) {
    writeStoredLists();
  }

  function mergeCustomItem(item: ShoppingItem) {
    const ingredientKey = makeItemKey(item.name, item.unit);
    for (const existing of customItems.values()) {
      if (
        existing.key === item.key ||
        existing.checked !== item.checked ||
        makeItemKey(existing.name, existing.unit) !== ingredientKey
      ) {
        continue;
      }

      if (item.quantity === null) return existing.key;
      const quantity = (existing.quantity ?? 0) + item.quantity;
      if (!Number.isFinite(quantity)) continue;

      existing.quantity = quantity;
      return existing.key;
    }

    customItems.set(item.key, item);
    return item.key;
  }

  function reconcileOrphans() {
    const currentKeys = new Set(menuItems.map((item) => item.key));
    for (const key of knownMenuItemKeys) {
      if (!currentKeys.has(key) && !removedKeys.has(key)) {
        orphanedKeys.add(key);
      }
    }
    for (const key of [...orphanedKeys]) {
      if (currentKeys.has(key)) orphanedKeys.delete(key);
    }
    knownMenuItemKeys.clear();
    for (const key of currentKeys) knownMenuItemKeys.add(key);
  }

  function listRecord(): StoredShoppingList {
    return {
      customItems: Array.from(customItems.values()),
      checkedKeys: Array.from(checkedKeys),
      removedKeys: Array.from(removedKeys),
      orphanedKeys: Array.from(orphanedKeys),
      menuItemKeys: menuItems.map((item) => item.key),
    };
  }

  /** Обновляет только отметки «больше не нужно», не перезаписывая ещё не слитые добавки. */
  function writeStoredLists() {
    const record = listRecord();

    record.customItems = Array.isArray(stored?.customItems)
      ? stored.customItems
      : [];

    record.checkedKeys = Array.isArray(stored?.checkedKeys)
      ? stored.checkedKeys
      : [];

    record.removedKeys = Array.isArray(stored?.removedKeys)
      ? stored.removedKeys
      : [];

    if (isMenu(stored?.menu)) record.menu = stored.menu;
    writeLocalStorage(storageKey, record);
  }

  function save() {
    const record = listRecord();
    if (menuIsSnapshot) record.menu = menu;
    writeLocalStorage(storageKey, record);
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
      reconcileOrphans();
      save();
    },
    get orphanedKeys() {
      return new Set(orphanedKeys);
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
      mergeCustomItem({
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
      let focusKey = key;
      const customItem = customItems.get(key);
      if (customItem) {
        if (customItem.checked !== checked) {
          focusKey = mergeCustomItem({ ...customItem, checked });
          if (focusKey !== key) customItems.delete(key);
        }
      } else if (
        menuItems.some((item) => item.key === key) &&
        !removedKeys.has(key)
      ) {
        if (checked) checkedKeys.add(key);
        else checkedKeys.delete(key);
      }
      save();
      return focusKey;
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
