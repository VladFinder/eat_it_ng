import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { InfoComponent } from './info.component';

it('previews meals without a session and resets the sample shopping list on reopening', () => {
  const fixture = TestBed.createComponent(InfoComponent);
  const page: HTMLElement = fixture.nativeElement;
  fixture.detectChanges();
  expect(page.querySelector('.intro a')?.getAttribute('href')).toBe('/demo');
  const dishes = page.querySelectorAll<HTMLButtonElement>('.switch button');
  const add = page.querySelector<HTMLButtonElement>('.slip button')!;
  expect(add.textContent).toContain('сливки');
  add.click();
  fixture.detectChanges();
  expect(add.getAttribute('aria-pressed')).toBe('true');
  dishes[0].click();
  fixture.detectChanges();
  expect(add.textContent).toContain('сыр');
  expect(add.getAttribute('aria-pressed')).toBe('false');
  dishes[2].click();
  fixture.detectChanges();
  expect(add.getAttribute('aria-pressed')).toBe('true');
  fixture.destroy();

  const reopened = TestBed.createComponent(InfoComponent);
  reopened.detectChanges();
  expect(reopened.nativeElement.querySelector('.slip button').getAttribute('aria-pressed')).toBe(
    'false',
  );
  reopened.destroy();
});
