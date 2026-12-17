import { Component } from '@angular/core';
import { setPublicMetadata } from './public-metadata';
import { MealPreviewComponent } from './meal-preview.component';

@Component({
  selector: 'app-info',
  imports: [MealPreviewComponent],
  host: { class: 'info-page' },
  templateUrl: './info.component.html',
  styleUrl: './info.component.scss',
})
export class InfoComponent {
  constructor() {
    setPublicMetadata(
      'info',
      'Homie — учёт сроков годности продуктов и меню на неделю',
      'Узнайте, как вести запасы в холодильнике, получать напоминания о сроках годности и делиться списком покупок с семьёй. Попробуйте Homie без регистрации.',
      {
        '@type': 'WebApplication',
        name: 'Homie',
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'Web',
      },
    );
  }
}
