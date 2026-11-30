import { normalizeName } from '../../utils';

export const makeItemKey = (name: string, unit: string | null): string => {
  return `${normalizeName(name)}::${unit ?? ''}`;
};
