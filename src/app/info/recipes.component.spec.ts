import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { RecipesComponent } from './recipes.component';

it('filters the public collection by every selected ingredient without an account', () => {
  const fixture = TestBed.createComponent(RecipesComponent);
  const root: HTMLElement = fixture.nativeElement;
  fixture.detectChanges();
  const count = root.querySelectorAll('details').length;
  expect(count).toBeGreaterThan(0);
  const click = (label: string) => {
    const item = Array.from(root.querySelectorAll('button')).find(
      (b) => b.textContent.trim() === label,
    );
    item!.click();
    fixture.detectChanges();
  };
  click('Куриное филе');
  click('Сыр');
  expect(root.querySelector('summary')?.textContent).toContain('Паста с курицей');
  expect(root.querySelectorAll('details').length).toBe(1);
  click('Яблоки');
  expect(root.querySelector('details')).toBeNull();
  click('Сбросить');
  expect(root.querySelectorAll('details').length).toBe(count);
});
