import { BaseComponent, Observable } from '../../core';
import { MOCK_MENU_FILLED } from '../../data';
import { addRecipeToSlot, removeRecipeFromSlot } from '../../model/menu';
import type { MealSlot, Menu } from '../../model/types.ts';

import { renderDailyMenu } from './ui/daily-menu';
import { renderRecipeCatalog } from './ui/recipe-catalog';

import './planner-page.css';

const menu$ = new Observable<Menu>(structuredClone(MOCK_MENU_FILLED));

export function renderPlannerPage(): BaseComponent {
  const pageContainer = new BaseComponent({
    className: ['planner-page'],
  });

  const pageWrapper = new BaseComponent({
    className: ['planner-page__wrapper'],
  });

  const onAdd = (slot: MealSlot, recipeId: string): void => {
    menu$.update((menu) => addRecipeToSlot(menu, slot, recipeId));
  };

  const onRemove = (slot: MealSlot, recipeId: string): void => {
    menu$.update((menu) => removeRecipeFromSlot(menu, slot, recipeId));
  };

  pageWrapper.append(
    renderRecipeCatalog(menu$, onAdd, onRemove),
    renderDailyMenu(menu$, onAdd, onRemove),
  );

  pageContainer.append(pageWrapper);

  return pageContainer;
}
