import { BaseComponent } from '../../../../../core';
import { plannerState } from '../../../../../state';
import { getAllElementsWithType } from '../../../../../utils';

import {
  FILTER_CATEGORIES,
  FILTER_CATEGORY_LABELS,
} from '../../../../../model/labels.ts';
import { renderSearchField } from '../search-field';

import './recipe-filters.css';

export function renderRecipeFiltersSection(): BaseComponent {
  const filtersContainer = new BaseComponent({
    className: ['recipe-filters'],
  });

  const filters = new BaseComponent({
    className: ['recipe-filters__list'],
  });

  for (const category of FILTER_CATEGORIES) {
    const chip = new BaseComponent({
      tag: 'button',
      className: ['recipe-filters__chip'],
      attrs: {
        type: 'button',
        'data-category': category,
        'aria-pressed': 'false',
      },
      text: FILTER_CATEGORY_LABELS[category],
    });

    chip.addEventListener('click', () => plannerState.category$.set(category));

    filters.append(chip);
  }

  filtersContainer.append(
    renderSearchField({
      placeholder: 'Найти рецепт...',
      label: 'Найти рецепт',
      onInput: (value) => plannerState.search$.set(value),
    }),
    filters,
  );

  filtersContainer.subscribe(plannerState.category$, (active) => {
    const allChips = getAllElementsWithType(
      HTMLButtonElement,
      '.recipe-filters__chip',
      filtersContainer.element,
    );

    for (const chip of allChips) {
      const isActive = chip.dataset.category === active;
      chip.classList.toggle('recipe-filters__chip--active', isActive);
      chip.setAttribute('aria-pressed', String(isActive));
    }
  });

  return filtersContainer;
}
