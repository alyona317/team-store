import { BaseComponent, Observable } from '../../../../../core';
import {
  MEAL_SLOTS,
  type MealSlot,
  type Menu,
  type Recipe,
} from '../../../../../model/types.ts';
import { MEAL_SLOT_LABELS } from '../../../../../model/labels.ts';
import { findSlotsForRecipe } from '../../../../../model/menu';

import './add-to-menu.css';

export function renderAddToMenu(
  recipe: Recipe,
  menu$: Observable<Menu>,
  onAdd: (slot: MealSlot, recipeId: string) => void,
  onRemove: (slot: MealSlot, recipeId: string) => void,
): BaseComponent<'div'> {
  const listId = `add-to-menu-${recipe.id}`;

  const root = new BaseComponent({
    tag: 'div',
    className: ['recipe-card__add'],
  });

  const trigger = new BaseComponent({
    tag: 'button',
    className: ['recipe-card__add-trigger'],
    attrs: {
      type: 'button',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      'aria-controls': listId,
    },
  });

  const list = new BaseComponent({
    tag: 'ul',
    className: ['recipe-card__slot-picker'],
    attrs: {
      id: listId,
      role: 'listbox',
      'aria-multiselectable': 'true',
      hidden: true,
    },
  });

  const options = new Map<MealSlot, BaseComponent<'button'>>();

  for (const slot of MEAL_SLOTS) {
    const item = new BaseComponent({ tag: 'li' });
    const slotButton = new BaseComponent({
      tag: 'button',
      className: ['recipe-card__slot-option'],
      attrs: {
        type: 'button',
        role: 'option',
        'data-slot': slot,
        'aria-selected': 'false',
      },
      text: MEAL_SLOT_LABELS[slot],
    });

    slotButton.addEventListener('click', () => {
      const inSlot = menu$.get().slots[slot].includes(recipe.id);
      if (inSlot) onRemove(slot, recipe.id);
      else onAdd(slot, recipe.id);
    });

    options.set(slot, slotButton);
    item.append(slotButton);
    list.append(item);
  }

  let open = false;

  const onPointerDown = (event: PointerEvent): void => {
    if (event.target instanceof Node && root.element.contains(event.target))
      return;
    setOpen(false);
  };

  const setOpen = (next: boolean): void => {
    if (open === next) return;

    open = next;
    root.element.classList.toggle('recipe-card__add--open', open);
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

    // Клик по пункту иногда шлёт focusout с relatedTarget === null
    // раньше, чем фокус успевает перейти на кнопку слота.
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

  root.subscribe(menu$, (menu) => {
    const inSlots = findSlotsForRecipe(menu, recipe.id);

    trigger.setText(
      inSlots.length === 0
        ? '+ В меню'
        : `✓ В меню${inSlots.length > 1 ? ` (${inSlots.length})` : ''}`,
    );
    root.element.classList.toggle(
      'recipe-card__add--in-menu',
      inSlots.length > 0,
    );

    for (const slot of MEAL_SLOTS) {
      const slotButton = options.get(slot);
      if (!slotButton) continue;

      const checked = inSlots.includes(slot);
      slotButton.setText(
        checked ? `✓ ${MEAL_SLOT_LABELS[slot]}` : MEAL_SLOT_LABELS[slot],
      );

      slotButton.element.classList.toggle(
        'recipe-card__slot-option--checked',
        checked,
      );
      slotButton.element.setAttribute('aria-selected', String(checked));
    }
  });

  root.append(trigger, list);
  return root;
}
