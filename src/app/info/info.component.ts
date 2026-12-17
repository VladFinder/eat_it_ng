import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { MealPreviewComponent } from './meal-preview.component';

@Component({
  selector: 'app-root',
  imports: [MealPreviewComponent],
  host: { class: 'info-page' },
  templateUrl: './info.component.html',
  styleUrl: './info.component.scss',
})
export class InfoComponent {
  constructor() {
    inject(Title).setTitle('Homie — продукты, рецепты и покупки для всей семьи');
  }
}
