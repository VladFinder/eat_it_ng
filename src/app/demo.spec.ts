import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { App } from './app';
import { ApiService } from './core/api.service';
import { DemoApiService } from './core/demo-api.service';
import { DEMO_MODE } from './core/demo-mode';
import { dinnerId } from './core/demo-data';

describe('Demo and guided tours', () => {
  afterEach(() => vi.restoreAllMocks());

  async function create() {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: ApiService, useClass: DemoApiService },
        { provide: DEMO_MODE, useValue: true },
      ],
    });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await vi.waitFor(() =>
      expect(fixture.componentInstance['recipes']().length).toBeGreaterThan(0),
    );
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('skips session, device permissions, polling and persistent preferences', async () => {
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    const removed = vi.spyOn(Storage.prototype, 'removeItem');
    const fixture = await create();
    const app = fixture.componentInstance;
    expect(app['currentUser']()?.id).toBe('guest');
    expect(app['refreshTimer']).toBeNull();
    expect(app['hasPlus']()).toBe(true);
    expect(app['recipes']().some((r) => r.liked)).toBe(true);
    expect(app['recipes']().some((r) => r.mine)).toBe(true);
    app['toggleRecipeLike'](dinnerId);
    app['clearNotifications']();
    app['startLesson']('intro');
    app['finishOnboarding']();
    app['setTab']('profile');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).not.toContain('Удалить аккаунт');
    expect(root.textContent).not.toContain('Обратная связь');
    expect(writes).not.toHaveBeenCalled();
    expect(removed).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('lets the real navigation button advance the tour and Escape dismiss it', async () => {
    const fixture = await create();
    const app = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    app['startLesson']('dinner');
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('[data-tour="nav-pick"]')!.click();
    fixture.detectChanges();
    expect(app['activeTab']()).toBe('pick');
    expect(app['onboardingStep']().target).toBe('almost');
    app['previousOnboardingStep']();
    fixture.detectChanges();
    expect(app['activeTab']()).toBe('fridge');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(root.querySelector('app-tour')).toBeNull();
    fixture.destroy();
  });

  it('only adds missing ingredients after an explicit click and can replay without duplicates', async () => {
    const fixture = await create();
    const app = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    for (let run = 0; run < 2; run++) {
      app['startLesson']('dinner');
      app['nextOnboardingStep']();
      app['nextOnboardingStep']();
      app['nextOnboardingStep']();
      fixture.detectChanges();
      expect(app['activeRecipe']()?.id).toBe(dinnerId);
      expect(app['shoppingItems']().filter((i) => i.name === 'Сливки')).toHaveLength(run);
      root.querySelector<HTMLButtonElement>('[data-tour="missing"]')!.click();
      await vi.waitFor(() => expect(app['saving']()).toBe(false));
      await fixture.whenStable();
      fixture.detectChanges();
      expect(app['shoppingItems']().filter((i) => i.name === 'Сливки')).toHaveLength(1);
      expect(app['onboardingStep']().target).toBe('nav-shopping');
      app['finishOnboarding']();
    }
    fixture.destroy();
  });
});
