import { describe, expect, it } from 'vitest';
import { filterRecipes } from './filter-recipes.ts';

import { MOCK_RECIPES } from '../../data';
import { ALL_CATEGORY } from '../types.ts';

describe('filterRecipes', () => {
  it('возвращает все рецепты при пустом запросе и ALL_CATEGORY', () => {
    const result = filterRecipes(MOCK_RECIPES, '', ALL_CATEGORY);
    expect(result).toHaveLength(MOCK_RECIPES.length);
  });

  it('возвращает тот же референс, когда фильтров нет', () => {
    const result = filterRecipes(MOCK_RECIPES, '   ', ALL_CATEGORY);
    expect(result).toBe(MOCK_RECIPES);
  });

  it('фильтрует по категории', () => {
    const result = filterRecipes(MOCK_RECIPES, '', 'salad');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((recipe) => recipe.category === 'salad')).toBe(true);
  });

  it('ищет по названию без учёта регистра', () => {
    const result = filterRecipes(MOCK_RECIPES, 'БОРЩ', ALL_CATEGORY);
    expect(result.map((recipe) => recipe.id)).toContain('recipe-2');
  });

  it('комбинирует поиск и категорию', () => {
    const result = filterRecipes(MOCK_RECIPES, 'салат', 'salad');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((recipe) => recipe.category === 'salad')).toBe(true);
    expect(
      result.every((recipe) => recipe.title.toLowerCase().includes('салат')),
    ).toBe(true);
  });

  it('возвращает пустой массив, если ничего не найдено', () => {
    expect(filterRecipes(MOCK_RECIPES, 'абракадабра', ALL_CATEGORY)).toEqual(
      [],
    );
  });

  it('не мутирует исходный массив', () => {
    const before = [...MOCK_RECIPES];
    filterRecipes(MOCK_RECIPES, 'борщ', 'first');
    expect(MOCK_RECIPES).toEqual(before);
  });

  it('находит по нескольким словам в любом порядке', () => {
    const result = filterRecipes(MOCK_RECIPES, 'цезарь салат', ALL_CATEGORY);
    expect(result.map((r) => r.id)).toContain('recipe-1');
  });
});
