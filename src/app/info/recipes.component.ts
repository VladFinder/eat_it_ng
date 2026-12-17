import { Component, computed, signal } from '@angular/core';
import { homeRecipes } from '../../../server/home-recipes.mjs';
import { setPublicMetadata } from './public-metadata';

@Component({
  selector: 'app-recipes',
  host: { class: 'info-page' },
  templateUrl: './recipes.component.html',
  styleUrl: './recipes.component.scss',
})
export class RecipesComponent {
  protected readonly dishes = homeRecipes.map((dish) => ({
    ...dish,
    steps: JSON.parse(dish.instructions) as string[],
  }));

  protected readonly choices = [
    'Картофель',
    'Куриное филе',
    'Яйца',
    'Молоко',
    'Сыр',
    'Творог',
    'Капуста',
    'Яблоки',
  ];
  protected readonly selected = signal<string[]>([]);
  protected readonly matching = computed(() => {
    const products = this.selected();
    return this.dishes.filter((dish) =>
      products.every((product) => dish.ingredients.some((item) => item.name === product)),
    );
  });

  constructor() {
    setPublicMetadata(
      'recipes',
      'Рецепты по продуктам из холодильника — подбор блюд | Homie',
      'Выберите продукты из холодильника и найдите домашние рецепты на две порции. В каждом есть время приготовления, количество ингредиентов и пошаговая инструкция.',
      { '@type': 'CollectionPage', name: 'Домашние рецепты по продуктам' },
    );
  }

  protected toggle(product: string) {
    this.selected.update((items) =>
      items.includes(product) ? items.filter((item) => item !== product) : [...items, product],
    );
  }
}
