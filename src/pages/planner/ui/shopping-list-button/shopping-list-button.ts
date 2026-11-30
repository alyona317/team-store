import basketIcon from '../../../../assets/svg/basket.svg?raw';

import { createButtonWithIcon } from '../../../../components';
import { BaseComponent } from '../../../../core';
import { menuState } from '../../../../state';
import { createSvgElement } from '../../../../utils';
import { transferMenuToShoppingList } from '../../../shopping/shopping-list-state';

export function renderShoppingListButton(): BaseComponent<'button'> {
  return createButtonWithIcon({
    text: 'Сформировать список покупок',
    icon: createSvgElement(basketIcon),
    className: ['daily-menu__button'],
    onClick: () => {
      transferMenuToShoppingList(menuState.menu$.get());
      window.location.assign('/shopping');
    },
  });
}
