import underline from '../../../../../assets/images/recipe-underline.webp';
import noImage from '../../../../../assets/recipes/no-image.webp';
import fireIcon from '../../../../../assets/svg/fire.svg?raw';
import timerIcon from '../../../../../assets/svg/timer.svg?raw';

import { BaseComponent, Observable } from '../../../../../core';
import type { MealSlot, Menu, Recipe } from '../../../../../model/types.ts';
import { renderInfoItem } from '../info-item';
import { renderAddToMenu } from '../add-to-menu';

import './recipe-card.css';

export function renderRecipeCardSection(
  visibleRecipes$: Observable<Recipe[]>,
  menu$: Observable<Menu>,
  onAdd: (slot: MealSlot, recipeId: string) => void,
  onRemove: (slot: MealSlot, recipeId: string) => void,
): BaseComponent {
  const container = new BaseComponent({ className: ['recipe-list'] });

  container.subscribe(visibleRecipes$, (recipes) => {
    container.clear();
    for (const recipe of recipes) {
      container.append(renderCard(recipe, menu$, onAdd, onRemove));
    }
  });

  return container;
}

function renderCard(
  recipe: Recipe,
  menu$: Observable<Menu>,
  onAdd: (slot: MealSlot, recipeId: string) => void,
  onRemove: (slot: MealSlot, recipeId: string) => void,
): BaseComponent {
  const recipeCard = new BaseComponent({
    className: ['recipe-card'],
    attrs: { 'data-recipe-id': recipe.id },
  });

  const image = new BaseComponent({
    tag: 'img',
    className: ['recipe-card__image'],
    attrs: {
      src: recipe.image ?? noImage,
      alt: recipe.title,
    },
  });

  const title = new BaseComponent({
    tag: 'span',
    className: ['recipe-card__title'],
    text: recipe.title,
  });

  const underlineImage = new BaseComponent({
    tag: 'span',
    className: ['recipe-card__underline'],
    attrs: { 'aria-hidden': 'true' },
  });
  underlineImage.append(
    new BaseComponent({
      tag: 'img',
      attrs: { src: underline, alt: '' },
    }),
  );

  const infoContainer = new BaseComponent({
    className: ['recipe-card__info'],
  });

  if (recipe.calories !== undefined) {
    infoContainer.append(
      renderInfoItem(fireIcon, String(recipe.calories) + ' ккал'),
    );
  }

  infoContainer.append(renderInfoItem(timerIcon, recipe.cookingTime + ' мин'));

  const addControl = renderAddToMenu(recipe, menu$, onAdd, onRemove);
  recipeCard.append(image, title, underlineImage, infoContainer, addControl);

  return recipeCard;
}
