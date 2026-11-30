import { BaseComponent, Observable } from '../../../../core';
import { plannerState } from '../../../../state';
import type { MealSlot, Menu } from '../../../../model/types.ts';

import { renderRecipeCardSection } from './recipe-card';
import { renderRecipeFiltersSection } from './recipe-filters';

import './recipe-catalog.css';

export function renderRecipeCatalog(
  menu$: Observable<Menu>,
  onAdd: (slot: MealSlot, recipeId: string) => void,
  onRemove: (slot: MealSlot, recipeId: string) => void,
): BaseComponent {
  const recipesContainer = new BaseComponent({
    className: ['recipe-catalog'],
  });

  const recipesHeader = new BaseComponent({
    className: ['recipe-catalog__header'],
    text: 'Каталог рецептов',
  });

  recipesContainer.append(
    recipesHeader,
    renderRecipeFiltersSection(),
    renderRecipeCardSection(
      plannerState.visibleRecipes$,
      menu$,
      onAdd,
      onRemove,
    ),
  );

  return recipesContainer;
}
