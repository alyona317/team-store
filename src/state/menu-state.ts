import { Observable } from '../core';
import { MOCK_MENU_FILLED } from '../data';
import { addRecipeToSlot, removeRecipeFromSlot } from '../model/menu';
import { MEAL_SLOTS, type MealSlot, type Menu } from '../model/types';
import { readLocalStorage, writeLocalStorage } from './local-storage';

const storageKey = 'meal-planner:menu';

export function isMenu(value: unknown): value is Menu {
  if (!value || typeof value !== 'object' || !('slots' in value)) return false;

  const slots = value.slots;
  if (!slots || typeof slots !== 'object') return false;

  const storedSlots = slots as Record<string, unknown>;
  return MEAL_SLOTS.every((slot) => {
    const ids = storedSlots[slot];
    return Array.isArray(ids) && ids.every((id) => typeof id === 'string');
  });
}

function readMenu(): Menu | undefined {
  const storedMenu = readLocalStorage(storageKey);
  return isMenu(storedMenu) ? storedMenu : undefined;
}

export class MenuState {
  readonly menu$ = new Observable<Menu>(
    readMenu() ?? structuredClone(MOCK_MENU_FILLED),
  );

  restore(): void {
    const menu = readMenu();
    if (menu) this.menu$.set(menu);
  }

  add(slot: MealSlot, recipeId: string): void {
    this.update(addRecipeToSlot(this.menu$.get(), slot, recipeId));
  }

  remove(slot: MealSlot, recipeId: string): void {
    this.update(removeRecipeFromSlot(this.menu$.get(), slot, recipeId));
  }

  private update(menu: Menu): void {
    writeLocalStorage(storageKey, menu);
    this.menu$.set(menu);
  }
}

export const menuState = new MenuState();
