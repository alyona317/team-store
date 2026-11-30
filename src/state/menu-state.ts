import { Observable } from '../core';
import { MOCK_MENU_FILLED } from '../data';
import { addRecipeToSlot, removeRecipeFromSlot } from '../model/menu';
import type { MealSlot, Menu } from '../model/types';

export class MenuState {
  readonly menu$ = new Observable<Menu>(structuredClone(MOCK_MENU_FILLED));

  add(slot: MealSlot, recipeId: string): void {
    this.menu$.update((menu) => addRecipeToSlot(menu, slot, recipeId));
  }

  remove(slot: MealSlot, recipeId: string): void {
    this.menu$.update((menu) => removeRecipeFromSlot(menu, slot, recipeId));
  }
}

export const menuState = new MenuState();
