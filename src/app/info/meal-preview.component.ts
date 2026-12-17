import { Component, signal } from '@angular/core';
import { demoDishes } from '../core/demo-data';

@Component({
  selector: 'app-meal-preview',
  templateUrl: './meal-preview.component.html',
  styleUrl: './meal-preview.component.scss',
})
export class MealPreviewComponent {
  private readonly dishes = demoDishes();
  protected readonly meals = [
    { label: 'Завтрак', dish: 'demo-omelette', image: 'egg' },
    { label: 'Обед', dish: 'demo-soup', image: 'soup' },
    { label: 'Ужин', dish: 'demo-pasta', image: 'pasta' },
  ].map((meal) => ({
    ...meal,
    recipe: this.dishes.find((dish) => dish.id === meal.dish)!,
  }));

  protected readonly selected = signal(this.meals[2]);
  protected readonly shopping = signal(new Set<string>());

  protected toggleShopping(ingredient: string) {
    this.shopping.update((items) => {
      const next = new Set(items);
      if (next.has(ingredient)) next.delete(ingredient);
      else next.add(ingredient);
      return next;
    });
  }
}
