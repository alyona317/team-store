import addIcon from '../../../../../../assets/svg/add.svg?raw';

import { createButtonWithIcon } from '../../../../../../components';
import { BaseComponent } from '../../../../../../core';
import type { MealSlot, Recipe } from '../../../../../../model/types.ts';
import { menuState } from '../../../../../../state';
import { createSvgElement } from '../../../../../../utils';

import './add-dish.css';

export function renderAddDish(
  slotName: MealSlot,
  recipes: Recipe[],
  catalog: Recipe[],
): BaseComponent {
  const takenIds = new Set(recipes.map((recipe) => recipe.id));
  const available = catalog.filter((recipe) => !takenIds.has(recipe.id));
  const listId = `meal-add-${slotName}`;

  const root = new BaseComponent({
    className: ['meal-section__add'],
  });

  const trigger = createButtonWithIcon({
    text: 'Добавить блюдо',
    icon: createSvgElement(addIcon),
    className: ['meal-section__button'],
  });
  trigger.element.setAttribute('aria-haspopup', 'listbox');
  trigger.element.setAttribute('aria-expanded', 'false');
  trigger.element.setAttribute('aria-controls', listId);

  const list = new BaseComponent({
    tag: 'ul',
    className: ['meal-section__picker'],
    attrs: {
      id: listId,
      role: 'listbox',
      hidden: true,
    },
  });

  if (available.length === 0) {
    list.append(
      new BaseComponent({
        tag: 'li',
        className: ['meal-section__picker-empty'],
        text: 'Все блюда уже добавлены',
      }),
    );
  } else {
    for (const recipe of available) {
      const item = new BaseComponent({ tag: 'li' });

      const option = new BaseComponent({
        tag: 'button',
        className: ['meal-section__picker-option'],
        attrs: { type: 'button', role: 'option' },
        text: recipe.title,
      });

      option.addEventListener('click', () =>
        menuState.add(slotName, recipe.id),
      );

      item.append(option);
      list.append(item);
    }
  }

  let open = false;

  const onPointerDown = (event: PointerEvent): void => {
    if (event.target instanceof Node && root.element.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const setOpen = (next: boolean): void => {
    if (open === next) return;

    open = next;
    root.element.classList.toggle('meal-section__add--open', open);
    trigger.element.setAttribute('aria-expanded', String(open));

    if (open) {
      list.element.removeAttribute('hidden');
      document.addEventListener('pointerdown', onPointerDown, true);
    } else {
      list.element.setAttribute('hidden', '');
      document.removeEventListener('pointerdown', onPointerDown, true);
    }
  };

  const destroy = root.destroy.bind(root);
  root.destroy = () => {
    document.removeEventListener('pointerdown', onPointerDown, true);
    destroy();
  };

  trigger.addEventListener('click', () => {
    setOpen(!open);
  });

  root.addEventListener('focusout', (event) => {
    const next = event.relatedTarget;
    if (next instanceof Node && root.element.contains(next)) return;

    requestAnimationFrame(() => {
      if (!root.element.isConnected) return;
      if (root.element.contains(document.activeElement)) return;
      setOpen(false);
    });
  });

  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !open) return;
    event.stopPropagation();
    trigger.element.focus();
    setOpen(false);
  });

  root.append(trigger, list);
  return root;
}
