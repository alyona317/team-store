import { ALL_CATEGORY } from '../types';
import type { FilterCategory, Recipe } from '../types';

export function filterRecipes(
  recipes: Recipe[],
  query: string,
  category: FilterCategory,
): Recipe[] {
  const normalizedQuery = query.trim().toLowerCase();

  // ничего не фильтруем — возвращаем исходный референс,
  // чтобы не провоцировать лишний вызов Observable
  if (category === ALL_CATEGORY && normalizedQuery === '') return recipes;

  const byCategory =
    category === ALL_CATEGORY
      ? recipes
      : recipes.filter((recipe) => recipe.category === category);

  if (normalizedQuery === '') {
    return byCategory;
  }

  // split(/\s+/) - разделитель - любой пробельный символ, один и более подряд
  // filter(Boolean) - убирает все пустые строки
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  // находим рецепт, который содержит все токены
  return byCategory.filter((recipe) => {
    const title = recipe.title.toLowerCase();
    return tokens.every((token) => title.includes(token));
  });
}
