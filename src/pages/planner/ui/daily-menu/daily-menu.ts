import { BaseComponent, Observable } from '../../../../core';
import { MOCK_RECIPES } from '../../../../data';
import { isMealSlot } from '../../../../model/labels.ts';
import {
  type MealSlot,
  type Menu,
  type Recipe,
} from '../../../../model/types.ts';

import { renderShoppingListButton } from '../shopping-list-button';
import { renderMealSection } from './meal-section';

import './daily-menu.css';

export function renderDailyMenu(
  menu$: Observable<Menu>,
  onAdd: (slot: MealSlot, recipeId: string) => void,
  onRemove: (slot: MealSlot, recipeId: string) => void,
): BaseComponent {
  const dailyMenuContainer = new BaseComponent({
    className: ['daily-menu'],
  });

  const dailyMenuHeader = new BaseComponent({
    className: ['daily-menu__header'],
    text: 'Моё меню на день',
  });

  dailyMenuContainer.append(dailyMenuHeader);

  const slotsContainer = new BaseComponent({
    className: ['daily-menu__slots'],
  });

  dailyMenuContainer.append(slotsContainer, renderShoppingListButton());

  const recipesById = new Map(
    MOCK_RECIPES.map((recipe) => [recipe.id, recipe]),
  );

  // подписка: на каждое изменение menu$ — перерисовка слотов
  slotsContainer.subscribe(menu$, (menu) => {
    slotsContainer.clear();

    for (const [slotKey, ids] of Object.entries(menu.slots)) {
      const recipes = ids
        .map((id) => recipesById.get(id))
        .filter((recipe): recipe is Recipe => recipe !== undefined);

      if (!isMealSlot(slotKey)) continue;
      slotsContainer.append(
        renderMealSection(slotKey, recipes, MOCK_RECIPES, onAdd, onRemove),
      );
    }
  });

  return dailyMenuContainer;
}
