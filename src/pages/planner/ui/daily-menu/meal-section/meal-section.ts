import threeLines from '../../../../../assets/images/three-lines.webp';
import addIcon from '../../../../../assets/svg/add.svg?raw';

import { createButtonWithIcon } from '../../../../../components';
import { BaseComponent } from '../../../../../core';
import { MEAL_SLOT_LABELS } from '../../../../../model/labels.ts';
import type { MealSlot, Recipe } from '../../../../../model/types.ts';
import { createSvgElement } from '../../../../../utils';

import { renderMenuItem } from '../menu-item';

import './meal-section.css';

export function renderMealSection(
  slotName: MealSlot,
  recipes: Recipe[],
  onRemove: (slot: MealSlot, recipeId: string) => void,
) {
  const slotContainer = new BaseComponent({
    className: ['meal-section'],
  });

  const slotHeader = new BaseComponent({
    className: ['meal-section__header'],
  });

  const slotTitle = new BaseComponent({
    tag: 'span',
    className: ['meal-section__title'],
    text: MEAL_SLOT_LABELS[slotName],
  });

  const slotMarks = new BaseComponent({
    tag: 'img',
    className: ['meal-section__marks'],
    attrs: {
      src: threeLines,
      alt: '',
      'aria-hidden': 'true',
    },
  });

  slotHeader.append(slotTitle, slotMarks);

  const slotList = new BaseComponent({
    tag: 'ul',
    className: ['meal-section__list'],
  });

  if (recipes.length === 0) {
    slotList.append(
      new BaseComponent({
        tag: 'li',
        className: ['meal-section__empty'],
        text: 'Пока ничего не добавлено',
      }),
    );
  } else {
    for (const recipe of recipes) {
      slotList.append(
        renderMenuItem(recipe, () => onRemove(slotName, recipe.id)),
      );
    }
  }

  const slotButton = createButtonWithIcon({
    text: 'Добавить блюдо',
    icon: createSvgElement(addIcon),
    className: ['meal-section__button'],
  });

  slotContainer.append(slotHeader, slotList, slotButton);

  return slotContainer;
}
