import { ALL_CATEGORY, type FilterCategory, type Recipe } from '../types';
import { normalizeName } from '../../utils';

/**
 * Фильтрует каталог рецептов по категории и поисковому запросу.
 *
 * Нечувствителен к регистру, букве «ё» и лишним пробелам — обе строки
 * проходят через normalizeName, после чего запрос разбивается
 * на токены по пробелам. Рецепт попадает в результат, только если его
 * название содержит все токены:
 *
 * - "сыр пармезан" → найдёт «Сыр пармезан»
 * - "салат цезарь" → найдёт «Салат «Цезарь»» независимо от порядка слов
 *
 * @param recipes — каталог рецептов; не мутируется
 * @param query — произвольный поисковый запрос; пустая строка = без поиска
 * @param category — категория блюда или ALL_CATEGORY; не мутируется
 * @returns отфильтрованный массив; в случае если ничего не фильтровалось -
 *   тот же `recipes`
 */
export function filterRecipes(
  recipes: Recipe[],
  query: string,
  category: FilterCategory,
): Recipe[] {
  const normalizedQuery = normalizeName(query);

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
  const tokens = normalizedQuery.split(/\s+/);

  // находим рецепт, который содержит все токены
  return byCategory.filter((recipe) => {
    const title = normalizeName(recipe.title);
    return tokens.every((token) => title.includes(token));
  });
}
