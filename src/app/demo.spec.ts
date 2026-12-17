import { of, Subject } from 'rxjs';
import type { MealPlanEntry } from './core/models';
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

  it('plans from a specific day on the free tier, reopens, replaces and removes the meal', async () => {
    const fixture = await create();
    const app = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const click = async (selector: string, index = 0) => {
      const target = root.querySelectorAll<HTMLElement>(selector)[index];
      expect(target, selector).toBeTruthy();
      expect(target.matches(':disabled'), selector).toBe(false);
      target.click();
      fixture.detectChanges();
      await fixture.whenStable();
      await vi.waitFor(() => expect(app['saving']() || app['mealLoading']()).toBe(false));
      fixture.detectChanges();
    };
    app['household'].update((home) => ({
      ...home!,
      subscription: {
        ...home!.subscription,
        plan: 'free',
        isPlus: false,
      },
    }));
    app['setTab']('recipes');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(app['hasPlus']()).toBe(false);
    await click('[data-tour="plan"]');
    await click('.meal-plan-week [aria-label="Следующая неделя"]');
    const from = app['weekStart']();
    await click('.meal-plan-week .week-days button', 6);
    const date = app['mealDate']();
    await click('.meal-plan-empty', 1);
    await click('.recipe-card');
    await click('.detail-actions button');
    expect(root.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    expect(app['mealType']()).toBe('lunch');
    expect(app['mealDate']()).toBe(date);
    await click('.meal-plan-form button[type="submit"]');
    expect(app['activeRecipeTab']()).toBe('planned');
    expect(app['mealPlan']()).toMatchObject([{ date, mealType: 'lunch' }]);
    const title = app['mealPlan']()[0].dish.title;
    await click('.meal-plan-week [aria-label="Предыдущая неделя"]');
    await click('.meal-plan-week [aria-label="Следующая неделя"]');
    expect(app['weekStart']()).toBe(from);
    await click('.meal-plan-week .week-days button', 6);
    await click('.meal-details');
    expect(app['activeRecipe']()?.title).toBe(title);
    await click('.detail-dialog .close-button');
    await click('.meal-change');
    await click('.recipe-card', 1);
    await click('.detail-actions button');
    expect(root.querySelector('.meal-plan-form')?.textContent).toContain(title);
    expect(app['mealPlan']()[0].dish.title).toBe(title);
    await click('.meal-plan-form button[type="submit"]');
    expect(app['mealPlan']()).toHaveLength(1);
    expect(app['mealPlan']()[0].dish.title).not.toBe(title);
    await click('.planned-meal .icon-button');
    expect(app['mealPlan']()).toEqual([]);
    fixture.destroy();
  });

  it('keeps a pending invitation actionable after reading and clearing notifications', async () => {
    const fixture = await create();
    const app = fixture.componentInstance;
    const invite = {
      ...app['notifications']()[0],
      id: 'invite',
      type: 'group_invite',
      readAt: null,
      data: { invitationId: 'pending', pending: true },
    };
    app['notifications'].set([invite]);
    vi.spyOn(TestBed.inject(ApiService), 'markNotification').mockReturnValue(
      of({
        ...invite,
        readAt: new Date().toISOString(),
        data: { invitationId: 'pending' },
      }),
    );
    await app['markAllNotificationsRead']();
    app['clearNotifications']();
    expect(app['notifications']()).toHaveLength(1);
    expect(app['notifications']()[0].readAt).toBeTruthy();
    expect(app['pendingInvitation'](app['notifications']()[0])).toBe(true);
    fixture.destroy();
  });

  it('keeps the selected week when an earlier request completes late', async () => {
    const fixture = await create();
    const app = fixture.componentInstance;
    const previous = new Subject<{ entries: MealPlanEntry[] }>();
    const api = TestBed.inject(ApiService);
    const initial = app['mealPlan']();
    vi.spyOn(api, 'getMealPlan').mockReturnValueOnce(previous);
    const pending = app['loadMealPlan']();
    app['changeWeek'](1);
    await fixture.whenStable();
    previous.next({ entries: initial });
    await pending;
    expect(app['mealPlan']()).toEqual([]);
    expect(app['mealLoading']()).toBe(false);
    fixture.destroy();
  });
});
