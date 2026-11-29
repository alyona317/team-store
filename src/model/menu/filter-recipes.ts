import type { FilterCategory, Recipe } from '../types';

export function filterRecipes(
  _recipes: Recipe[],
  _query: string,
  _category: FilterCategory,
): Recipe[] {
  throw new Error('filterRecipes: not implemented');
}
