import { BaseComponent } from '../../../../core';
import { plannerState } from '../../../../state';

import { renderRecipeCardSection } from './recipe-card';
import { renderRecipeFiltersSection } from './recipe-filters';

import './recipe-catalog.css';

export function renderRecipeCatalog(): BaseComponent {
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
    renderRecipeCardSection(plannerState.visibleRecipes$),
  );

  return recipesContainer;
}
