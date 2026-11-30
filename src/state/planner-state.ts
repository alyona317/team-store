import { Observable } from '../core';
import { MOCK_RECIPES } from '../data';
import { ALL_CATEGORY, type FilterCategory, type Recipe } from '../model/types';
import { filterRecipes } from '../model/menu';

export class PlannerState {
  readonly search$ = new Observable('');
  readonly category$ = new Observable<FilterCategory>(ALL_CATEGORY);
  readonly visibleRecipes$ = new Observable<Recipe[]>(MOCK_RECIPES);

  constructor() {
    this.search$.subscribe(() => this.recompute());
    this.category$.subscribe(() => this.recompute());
  }

  private recompute(): void {
    this.visibleRecipes$.set(
      filterRecipes(MOCK_RECIPES, this.search$.get(), this.category$.get()),
    );
  }
}

export const plannerState = new PlannerState();
