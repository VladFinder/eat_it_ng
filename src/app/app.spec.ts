import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of, Subject, throwError } from 'rxjs';
import { describe, beforeEach, expect, it, vi } from 'vitest';
import { App } from './app';
import { ApiService } from './core/api.service';
import { LiveUpdateService } from './core/live-update.service';
import { NativeOAuthService } from './core/native-oauth.service';

describe('App', () => {
  let apiService: {
    setSessionToken: ReturnType<typeof vi.fn>;
    clearSessionToken?: ReturnType<typeof vi.fn>;
    me: ReturnType<typeof vi.fn>;
    getAuthProviders: ReturnType<typeof vi.fn>;
    getDevSummary: ReturnType<typeof vi.fn>;
    getDevSupportTickets: ReturnType<typeof vi.fn>;
    getDevFeedback: ReturnType<typeof vi.fn>;
    getDevUsers: ReturnType<typeof vi.fn>;
    getState: ReturnType<typeof vi.fn>;
    leaveHousehold: ReturnType<typeof vi.fn>;
    createFridgeItem: ReturnType<typeof vi.fn>;
    consumeFridgeItem: ReturnType<typeof vi.fn>;
    createShoppingItem: ReturnType<typeof vi.fn>;
    addRecipeIngredientsToShopping: ReturnType<typeof vi.fn>;
    deleteDish: ReturnType<typeof vi.fn>;
    moveFridgeToShopping: ReturnType<typeof vi.fn>;
    deleteFridgeItem: ReturnType<typeof vi.fn>;
    getNotifications: ReturnType<typeof vi.fn>;
    getSupportTickets: ReturnType<typeof vi.fn>;
    getRecipeMatches: ReturnType<typeof vi.fn>;
    createDish: ReturnType<typeof vi.fn>;
    updateRecipe: ReturnType<typeof vi.fn>;
    getRecipes: ReturnType<typeof vi.fn>;
    getDishes: ReturnType<typeof vi.fn>;
    saveDevRecipeTranslation: ReturnType<typeof vi.fn>;
    saveDevProductTranslation: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    apiService = {
      setSessionToken: vi.fn(),
      me: vi.fn().mockReturnValue(
        of({
          user: {
            id: 'user-1',
            email: 'test@example.com',
            displayName: 'Тест',
            householdId: 'household-1',
            authProvider: 'password',
          },
        }),
      ),
      getAuthProviders: vi
        .fn()
        .mockReturnValue(of({ password: true, google: false, apple: false })),
      getDevSummary: vi.fn(),
      getDevSupportTickets: vi.fn().mockReturnValue(of({ tickets: [], nextOffset: null })),
      getDevFeedback: vi.fn().mockReturnValue(of({ feedback: [] })),
      getDevUsers: vi.fn().mockReturnValue(of({ users: [] })),
      getState: vi.fn().mockReturnValue(
        of({
          fridgeItems: [],
          shoppingItems: [],
          household: { id: 'household-1', name: 'Дом', members: [] },
        }),
      ),
      leaveHousehold: vi.fn(),
      createFridgeItem: vi.fn().mockImplementation((payload: Record<string, unknown>) =>
        of({
          id: 'fridge-1',
          createdAt: '2026-08-26T00:00:00.000Z',
          updatedAt: '2026-08-26T00:00:00.000Z',
          ...payload,
        }),
      ),
      consumeFridgeItem: vi.fn().mockReturnValue(of({ removed: true, item: null })),
      moveFridgeToShopping: vi.fn().mockReturnValue(
        of({
          id: 'moved-1',
          name: 'Test item',
          quantity: 1,
          unit: 'шт.',
          category: 'products',
          checked: false,
        }),
      ),
      deleteFridgeItem: vi.fn().mockReturnValue(of(undefined)),
      createShoppingItem: vi.fn().mockImplementation((payload: Record<string, unknown>) =>
        of({
          id: 'shopping-1',
          checked: false,
          createdAt: '2026-08-26T00:00:00.000Z',
          updatedAt: '2026-08-26T00:00:00.000Z',
          ...payload,
        }),
      ),
      addRecipeIngredientsToShopping: vi
        .fn()
        .mockReturnValue(of({ items: [], addedCount: 0, skippedCount: 0 })),
      deleteDish: vi.fn().mockReturnValue(of(undefined)),
      getNotifications: vi.fn().mockReturnValue(of({ notifications: [] })),
      getSupportTickets: vi.fn().mockReturnValue(of({ tickets: [] })),
      getRecipeMatches: vi.fn().mockReturnValue(of({ recipes: [] })),
      createDish: vi.fn().mockReturnValue(of({ recipes: [] })),
      updateRecipe: vi.fn().mockReturnValue(of({ recipes: [] })),
      getRecipes: vi.fn().mockReturnValue(of({ recipes: [] })),
      getDishes: vi.fn().mockReturnValue(of({ recipes: [] })),
      saveDevRecipeTranslation: vi.fn(),
      saveDevProductTranslation: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: ApiService,
          useValue: apiService,
        },
      ],
    }).compileComponents();
  });

  it('completes the intro on an empty account without needing push permissions', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const key = 'eat-it.onboarding.completed.new-home';
    app['currentUser'].set({
      id: 'new-home',
      displayName: 'Анна',
      email: 'anna@example.test',
      householdId: 'home',
      authProvider: 'password',
    });
    app['pushPermission'].set('denied');
    const requestPush = vi.spyOn(
      app as unknown as { enablePushNotifications: () => Promise<boolean> },
      'enablePushNotifications',
    );
    try {
      app['startLesson']('intro');
      expect(app['onboardingSteps']().some(step => step.target === 'item')).toBe(false);
      for (const step of app['onboardingSteps']()) {
        expect(app['activeTab']()).toBe(step.tab);
        app['nextOnboardingStep']();
      }
      expect(app['onboardingOpen']()).toBe(false);
      expect(localStorage.getItem(key)).toBe('true');
      expect(requestPush).not.toHaveBeenCalled();
      expect(apiService.createFridgeItem).not.toHaveBeenCalled();
      expect(apiService.createShoppingItem).not.toHaveBeenCalled();
      expect(apiService.addRecipeIngredientsToShopping).not.toHaveBeenCalled();
    } finally {
      localStorage.removeItem(key);
      requestPush.mockRestore();
      fixture.destroy();
    }
  });

  it('rejects mismatched passwords before submitting registration', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app['setAuthMode']('register');
    app['authForm'].password = 'first-password';
    app['authForm'].passwordConfirmation = 'second-password';

    await app['submitAuth']();

    expect(app['authError']()).toBe('Пароли не совпадают.');
    expect(app['saving']()).toBe(false);
    fixture.destroy();
  });

  it('saves manual recipe translations and updates the admin status without hiding failures', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    const recipe = {
      id: 'translation-test',
      title: 'Машинное название',
      description: '',
      instructions: ['Машинный шаг'],
      products: [],
      translationStatus: 'machine',
    };
    app.devRecipes.set([recipe]);
    app.editDevRecipeTranslation(recipe);
    app.devTranslationForm.title = 'Ручное название';
    app.devTranslationForm.instructions = 'Первый шаг\n\nВторой шаг';
    apiService.saveDevRecipeTranslation.mockReturnValueOnce(throwError(() => new Error('offline')));
    await app.saveDevTranslation();
    expect(app.devTranslationRecipe()).not.toBeNull();
    expect(app.devTranslationError()).toBeTruthy();
    apiService.saveDevRecipeTranslation.mockReturnValueOnce(
      of({
        recipe: {
          ...recipe,
          title: 'Ручное название',
          instructions: ['Первый шаг', 'Второй шаг'],
          translationStatus: 'manual',
        },
      }),
    );
    await app.saveDevTranslation();
    expect(apiService.saveDevRecipeTranslation).toHaveBeenLastCalledWith('translation-test', {
      title: 'Ручное название',
      description: '',
      instructions: ['Первый шаг', 'Второй шаг'],
      mealTypes: [],
    });
    expect(app.devRecipes()[0].translationStatus).toBe('manual');
    expect(app.devTranslationRecipe()).toBeNull();
    fixture.destroy();
  });

  it('updates a manually translated product everywhere in the admin recipe list', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    const product = { id: 'product', name: 'rice', translationStatus: 'original' };
    app.devProducts.set([product]);
    app.devRecipes.set([{ id: 'recipe', products: [product], ingredients: ['rice'] }]);
    app.editDevProductTranslation(product);
    app.devTranslationForm.productName = 'Рис';
    apiService.saveDevProductTranslation.mockReturnValueOnce(
      of({ product: { ...product, name: 'Рис', translationStatus: 'manual' } }),
    );
    await app.saveDevTranslation();
    expect(apiService.saveDevProductTranslation).toHaveBeenCalledWith('product', 'Рис');
    expect(app.devRecipes()[0].ingredients).toEqual(['Рис']);
    expect(app.devProducts()[0].translationStatus).toBe('manual');
    expect(app.devTranslationProduct()).toBeNull();
    fixture.destroy();
  });

  it('does not grant frontend admin access from an unverified owner email', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    app.currentUser.set({ id: 'owner', email: 'vladfinder@yandex.ru', isAdmin: false });
    expect(app.hasDevAccess()).toBe(false);
    app.currentUser.set({ id: 'owner', email: 'vladfinder@yandex.ru', isAdmin: true });
    expect(app.hasDevAccess()).toBe(true);
    fixture.destroy();
  });

  it('opens Dev center only for administrators', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    const load = vi.spyOn(app, 'loadDevData').mockResolvedValue(undefined);
    app.currentUser.set({ id: 'owner', isAdmin: false });
    await app.openDevCenter();
    expect(app.devMode()).toBe(false);
    expect(load).not.toHaveBeenCalled();
    app.currentUser.set({ id: 'owner', isAdmin: true });
    await app.openDevCenter();
    expect(app.devMode()).toBe(true);
    expect(load).toHaveBeenCalledOnce();
    expect(app.loading()).toBe(false);
    fixture.destroy();
  });

  it('cancels leaving a shared home and keeps data when the server rejects leaving', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    const household = { id: 'shared', name: 'Дом', members: [{ id: 'one' }, { id: 'two' }] };
    app.household.set(household);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await app.leaveHousehold();
    expect(apiService.leaveHousehold).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    apiService.leaveHousehold.mockReturnValue(throwError(() => new Error('Offline')));
    await app.leaveHousehold();
    expect(apiService.leaveHousehold).toHaveBeenCalledOnce();
    expect(app.household()).toEqual(household);
    expect(app.saving()).toBe(false);
    expect(app.apiError()).toBeTruthy();
    confirm.mockRestore();
    fixture.destroy();
  });

  it('keeps the last dashboard snapshot with an explicit error and clears it after recovery', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    app.currentUser.set({ id: 'admin', isAdmin: true });
    const snapshot = {
      generatedAt: '2026-10-14T10:00:00Z',
      support: { unansweredTickets: 140 },
      activity: { days: [{ users: 0, supportTickets: 0, feedback: 0 }] },
    };
    apiService.getDevSummary.mockReturnValue(of(snapshot));
    await app.loadDevData();
    expect(app.devUnansweredTickets()).toBe(140);
    expect(app.devActivityHeight(0)).toBe('0%');
    const updated = app.devLastUpdated();
    apiService.getDevSummary.mockReturnValue(throwError(() => new Error('Offline')));
    await app.loadDevData();
    expect(app.devSummary()).toEqual(snapshot);
    expect(app.devLastUpdated()).toBe(updated);
    expect(app.devDataError()).toContain('последние успешно загруженные');
    expect(app.devDataLoading()).toBe(false);
    apiService.getDevSummary.mockReturnValue(of(snapshot));
    await app.loadDevData();
    expect(app.devDataError()).toBe('');
    fixture.destroy();
  });

  it('filters support on the server and preserves loaded pages during dashboard refresh', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    app.currentUser.set({ id: 'admin', isAdmin: true });
    apiService.getDevSummary.mockReturnValue(of({ generatedAt: '2026-10-14T10:00:00Z' }));
    apiService.getDevSupportTickets.mockImplementation((_filter: string, offset: number) =>
      of({ tickets: [{ id: `ticket-${offset}` }], nextOffset: offset === 0 ? 100 : null }),
    );
    await app.filterDevTickets('unanswered');
    expect(apiService.getDevSupportTickets).toHaveBeenLastCalledWith('unanswered', 0);
    await app.loadMoreDevTickets();
    expect(app.devTickets().map((ticket: any) => ticket.id)).toEqual(['ticket-0', 'ticket-100']);
    await app.loadDevData();
    expect(app.devTickets()).toHaveLength(2);
    await app.filterDevTickets('closed');
    expect(app.devTickets()).toHaveLength(1);
    expect(apiService.getDevSupportTickets).toHaveBeenLastCalledWith('closed', 0);
    fixture.destroy();
  });

  it('refreshes server admin rights without discarding the current session', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    app.currentUser.set({ id: 'owner', isAdmin: false });
    app.loading.set(false);
    apiService.me.mockReturnValueOnce(of({ user: { id: 'owner', isAdmin: true } }));
    const load = vi.spyOn(app, 'loadDevData').mockResolvedValue(undefined);
    vi.spyOn(app, 'startRealtimeRefresh').mockImplementation(() => {});
    await app.refreshDevAccess();
    expect(app.hasDevAccess()).toBe(true);
    expect(load).toHaveBeenCalledOnce();
    expect(app.currentUser().id).toBe('owner');
    expect(app.loading()).toBe(false);
    fixture.destroy();
  });

  it('keeps loaded catalog pages when switching tabs, but retries a failed page', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    const load = vi.spyOn(app, 'loadRecipeCatalog').mockResolvedValue(undefined);
    vi.spyOn(app, 'loadUserDishes').mockResolvedValue(undefined);
    vi.spyOn(app, 'loadMealPlan').mockResolvedValue(undefined);
    app.catalogIds.set(['first-page', 'second-page']);
    app.catalogNextOffset.set(40);
    app.setTab('recipes');
    expect(load).not.toHaveBeenCalled();
    expect(app.catalogIds()).toEqual(['first-page', 'second-page']);
    expect(app.catalogNextOffset()).toBe(40);
    app.catalogLoadFailed.set(true);
    app.setTab('recipes');
    expect(load).toHaveBeenCalledOnce();
    fixture.destroy();
  });

  it('keeps recipe preferences separate between accounts and ignores malformed caches', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    const firstKey = 'eat-it.recipes.account-first';
    const secondKey = 'eat-it.recipes.account-second';
    try {
      app.currentUser.set({ id: 'account-first' });
      app.recipes.set([{ id: 'private-recipe', title: 'Private recipe', liked: true, mine: true }]);
      app.persistRecipes();
      app.loadAccountPreferences('account-second');
      expect(app.recipes()).toEqual([]);
      app.loadAccountPreferences('account-first');
      expect(app.recipes()[0].id).toBe('private-recipe');
      localStorage.setItem(secondKey, '{}');
      app.loadAccountPreferences('account-second');
      expect(app.recipes()).toEqual([]);
    } finally {
      localStorage.removeItem(firstKey);
      localStorage.removeItem(secondKey);
      fixture.destroy();
    }
  });

  it('clears recipes, meal plans, admin data and open dialogs on logout', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    apiService.clearSessionToken = vi.fn();
    for (const field of [
      'recipes',
      'mealPlan',
      'devUsers',
      'devRecipes',
      'recipeDishIdeas',
      'userDishIdeas',
    ]) {
      app[field].set([{ id: 'private-record' }]);
    }
    app.activeRecipe.set({ id: 'private-record' });
    app.fridgeAddOpen.set(true);
    app.resetSession();
    for (const field of [
      'recipes',
      'mealPlan',
      'devUsers',
      'devRecipes',
      'recipeDishIdeas',
      'userDishIdeas',
    ]) {
      expect(app[field]()).toEqual([]);
    }
    expect(app.activeRecipe()).toBeNull();
    expect(app.fridgeAddOpen()).toBe(false);
    fixture.destroy();
  });

  it('does not restore private data from a response arriving after logout', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    apiService.clearSessionToken = vi.fn();
    app.currentUser.set({ id: 'user-before-logout' });
    const response = new Subject();
    apiService.getState.mockReturnValue(response);
    const pending = app.loadState();
    app.resetSession();
    response.next({
      fridgeItems: [{ id: 'private-stock' }],
      shoppingItems: [],
      household: { id: 'old-home' },
    });
    response.complete();
    await pending;
    expect(app.fridgeItems()).toEqual([]);
    expect(app.household()).toBeNull();
    fixture.destroy();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('keeps a barcode addition when a realtime refresh returns an older shopping snapshot', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    await fixture.whenStable();
    await app['initializeSession']();
    app['stopRealtimeRefresh']();
    const response = new Subject();
    apiService.getState.mockReturnValue(response);
    const pending = app['refreshState']();
    const item = {
      id: 'scanned-item', name: 'Молоко', quantity: 1, unit: 'шт.' as const,
      category: 'products' as const, checked: false,
      createdAt: '2026-10-30T00:00:00Z', updatedAt: '2026-10-30T00:00:00Z',
    };
    app['acceptBarcodeAddition']({ target: 'shopping', item });
    response.next({
      fridgeItems: [], shoppingItems: [],
      household: { id: 'household-1', name: 'Дом', members: [] },
    });
    response.complete();
    await pending;
    expect(app['shoppingItems']()).toEqual([item]);
    fixture.destroy();
  });

  it('should render the authentication screen', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('С возвращением');
    expect(compiled.textContent).toContain('Проверяем сессию');
  });

  it.each([
    { platform: 'web', info: null, expected: 'Веб-версия' },
    {
      platform: 'android',
      info: { appVersion: '2.0.0', updateVersion: null },
      expected: 'В составе приложения',
    },
    {
      platform: 'android',
      info: { appVersion: '2.0.0', updateVersion: '2.0.0-20261029-abc123' },
      expected: '2.0.0-20261029-abc123',
    },
  ])('opens app information from the profile: $expected', async ({ platform, info, expected }) => {
    TestBed.overrideProvider(LiveUpdateService, {
      useValue: {
        isAndroid: platform === 'android',
        releaseVersion: '2.0.1',
        versionInfo: signal(info),
        phase: signal('idle'),
        start: vi.fn().mockResolvedValue(undefined),
      },
    });
    const fixture = TestBed.createComponent(App);
    try {
      await fixture.whenStable();
      const app = fixture.componentInstance;
      await app['initializeSession']();
      app['onboardingOpen'].set(false);
      app['setTab']('profile');
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      const aboutButton = Array.from(element.querySelectorAll<HTMLButtonElement>('.profile-menu button'))
        .find((button) => button.textContent?.includes('О приложении'));
      expect(aboutButton).toBeTruthy();
      aboutButton!.click();
      fixture.detectChanges();
      const about = element.querySelector('.about-app');
      expect(about?.textContent).toContain('Homie');
      expect(about?.textContent).toContain(expected);
      if (info) {
        expect(about?.textContent).toContain(info.appVersion);
        expect(about?.textContent).toContain('Версия обновления');
      } else {
        expect(about?.textContent).toContain('Версия приложения');
        expect(about?.textContent).toContain('2.0.1');
        expect(about?.textContent).not.toContain('Версия обновления');
      }
      element.querySelector<HTMLButtonElement>('[aria-label="Назад в профиль"]')!.click();
      fixture.detectChanges();
      expect(element.querySelector('.profile-menu')).toBeTruthy();
    } finally {
      fixture.destroy();
    }
  });

  it('completes native Google sign-in inside the app and stores the app session', async () => {
    const result = {
      token: 'native-google-token',
      expiresAt: '2026-12-01T00:00:00Z',
      user: {
        id: 'native-google-user',
        email: 'native@example.test',
        displayName: 'Google user',
        householdId: 'household-1',
        authProvider: 'google',
      },
    };
    const native = {
      isNative: true,
      pending: signal(false),
      hasPending: () => false,
      signIn: vi.fn().mockResolvedValue(result),
      cancel: vi.fn(),
    };
    TestBed.overrideProvider(NativeOAuthService, { useValue: native });
    const fixture = TestBed.createComponent(App);
    try {
      fixture.detectChanges();
      await fixture.whenStable();
      const app = fixture.componentInstance;
      await app['initializeSession']();
      app['currentUser'].set(null);
      await app['startOAuth']('google');
      expect(native.signIn).toHaveBeenCalledWith('google');
      expect(apiService.setSessionToken).toHaveBeenCalledWith(result.token);
      expect(app['currentUser']()?.id).toBe(result.user.id);
      expect(app['saving']()).toBe(false);
      expect(apiService.getState).toHaveBeenCalled();
    } finally {
      fixture.destroy();
    }
  });

  it('shows manual return guidance and lets the user cancel native Google sign-in', async () => {
    let reject!: (error: Error) => void;
    const result = new Promise<never>((_, fail) => {
      reject = fail;
    });
    const native = {
      isNative: true,
      pending: signal(false),
      hasPending: () => false,
      signIn: vi.fn().mockImplementation(() => {
        native.pending.set(true);
        return result;
      }),
      cancel: vi.fn().mockImplementation(() => {
        native.pending.set(false);
        reject(new Error('Вход отменён. Можно попробовать снова.'));
      }),
    };
    TestBed.overrideProvider(NativeOAuthService, { useValue: native });
    const fixture = TestBed.createComponent(App);
    try {
      fixture.detectChanges();
      await fixture.whenStable();
      const app = fixture.componentInstance;
      await app['initializeSession']();
      app['currentUser'].set(null);
      app['onboardingOpen'].set(false);
      const operation = app['startOAuth']('google');
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      expect(element.textContent).toContain('Завершите вход в браузере');
      expect(element.textContent).toContain('вернитесь в Homie');
      const cancel = Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find(
        (button) => button.textContent?.includes('Отменить вход'),
      );
      expect(cancel).toBeTruthy();
      cancel!.click();
      await operation;
      expect(app['currentUser']()).toBeNull();
      expect(app['saving']()).toBe(false);
      expect(app['authError']()).toContain('Вход отменён');
      expect(apiService.setSessionToken).not.toHaveBeenCalled();
    } finally {
      fixture.destroy();
    }
  });

  it('stores household items without expiry date', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    await fixture.whenStable();

    app.setCategory('household');
    app.newFridgeItem.name = 'Капсулы для стирки';
    app.newFridgeItem.quantity = 2;

    await app.addFridgeItem();

    expect(apiService.createFridgeItem).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Капсулы для стирки',
        category: 'household',
        expiresAt: null,
        reminderDays: 0,
      }),
    );
  });

  it('stores products without expiry date when no-expiry is enabled', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    await fixture.whenStable();

    app.setCategory('products');
    app.newFridgeItem.name = 'Кофе';
    app.newFridgeItem.noExpiry = true;

    await app.addFridgeItem();

    expect(apiService.createFridgeItem).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Кофе',
        category: 'products',
        expiresAt: null,
        reminderDays: 0,
      }),
    );
  });

  it('stores medicine with an expiry date', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    await fixture.whenStable();

    app.setCategory('medicine');
    app.newFridgeItem.name = 'Ибупрофен';
    app.newFridgeItem.expiresAt = '2027-01-15';

    await app.addFridgeItem();

    expect(apiService.createFridgeItem).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Ибупрофен',
        category: 'medicine',
        expiresAt: '2027-01-15',
      }),
    );
  });

  it('adds a fully consumed item to shopping after confirmation', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance as any;
    await fixture.whenStable();
    vi.spyOn(window, 'prompt').mockReturnValue('1');
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    await app.consumeFridgeItem({
      id: 'fridge-1',
      name: 'Молоко',
      quantity: 1,
      unit: 'л',
      expiresAt: '2026-09-10',
      reminderDays: 1,
      category: 'products',
      createdAt: '2026-08-26T00:00:00.000Z',
      updatedAt: '2026-08-26T00:00:00.000Z',
    });

    expect(apiService.createShoppingItem).toHaveBeenCalledWith({
      name: 'Молоко',
      quantity: 1,
      unit: 'л',
      category: 'products',
    });
  });

  describe('inventory search and sorting', () => {
    function fridgeItem(
      id: string,
      name: string,
      category: 'products' | 'household' | 'medicine',
      createdAt: string,
      quantity = 1,
      expiresAt: string | null = null,
    ) {
      return {
        id,
        name,
        category,
        quantity,
        unit: 'шт.',
        expiresAt,
        reminderDays: 2,
        autoAddToShopping: false,
        createdAt,
        updatedAt: createdAt,
      };
    }

    function shoppingItem(
      id: string,
      name: string,
      category: 'products' | 'household' | 'medicine',
      createdAt: string,
      quantity: number,
      checked = false,
    ) {
      return {
        id,
        name,
        category,
        quantity,
        unit: 'шт.',
        checked,
        createdAt,
        updatedAt: createdAt,
      };
    }

    it('searches by a name fragment only inside the active stock section', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.fridgeItems.set([
        fridgeItem('potato', 'Картошка', 'products', '2026-09-03T00:00:00.000Z'),
        fridgeItem('cabbage', 'Капуста', 'products', '2026-09-02T00:00:00.000Z'),
        fridgeItem('milk', 'Молоко', 'products', '2026-09-01T00:00:00.000Z'),
        fridgeItem('drops', 'Капли', 'medicine', '2026-09-04T00:00:00.000Z'),
      ]);

      app.activeCategory.set('products');
      app.fridgeSearch.set('КА');
      expect(app.visibleFridgeItems().map((item: any) => item.name)).toEqual([
        'Картошка',
        'Капуста',
      ]);

      app.activeCategory.set('medicine');
      expect(app.visibleFridgeItems().map((item: any) => item.name)).toEqual(['Капли']);
      fixture.destroy();
    });

    it('filters stock by expiry state and sorts it by expiry or name', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.fridgeItems.set([
        fridgeItem('expired', 'Яблоко', 'products', '2026-09-01T00:00:00.000Z', 2, '2020-01-01'),
        fridgeItem('soon', 'Молоко', 'products', '2026-09-03T00:00:00.000Z', 1, app.addDays(1)),
        fridgeItem('no-expiry', 'Абрикос', 'products', '2026-09-02T00:00:00.000Z', 5),
      ]);

      app.fridgeStatusFilter.set('expired');
      expect(app.visibleFridgeItems().map((item: any) => item.id)).toEqual(['expired']);
      app.fridgeStatusFilter.set('soon');
      expect(app.visibleFridgeItems().map((item: any) => item.id)).toEqual(['soon']);
      app.fridgeStatusFilter.set('no-expiry');
      expect(app.visibleFridgeItems().map((item: any) => item.id)).toEqual(['no-expiry']);

      app.fridgeStatusFilter.set('all');
      app.fridgeSort.set('expiry');
      expect(app.visibleFridgeItems().map((item: any) => item.id)).toEqual([
        'expired',
        'soon',
        'no-expiry',
      ]);
      app.fridgeSort.set('name');
      expect(app.visibleFridgeItems().map((item: any) => item.id)).toEqual([
        'no-expiry',
        'soon',
        'expired',
      ]);
      fixture.destroy();
    });

    it('searches and sorts the current shopping section', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.shoppingItems.set([
        shoppingItem('potato', 'Картошка', 'products', '2026-09-03T00:00:00.000Z', 2),
        shoppingItem('cabbage', 'Капуста', 'products', '2026-09-01T00:00:00.000Z', 5, true),
        shoppingItem('drops', 'Капли', 'medicine', '2026-09-04T00:00:00.000Z', 1),
      ]);

      app.activeShoppingFilter.set('products');
      app.shoppingSearch.set('ка');
      expect(app.visibleShoppingItems().map((item: any) => item.id)).toEqual(['potato', 'cabbage']);

      app.shoppingSearch.set('');
      app.shoppingSort.set('status');
      expect(app.visibleShoppingItems().map((item: any) => item.id)).toEqual(['potato', 'cabbage']);

      app.activeShoppingFilter.set('medicine');
      expect(app.visibleShoppingItems().map((item: any) => item.id)).toEqual(['drops']);
      fixture.destroy();
    });
  });

  describe('recipe flow', () => {
    async function readyApp() {
      const fixture = TestBed.createComponent(App);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const app = fixture.componentInstance as any;
      await app.initializeSession();
      app.stopRealtimeRefresh();
      return { fixture, app };
    }

    function suggestion(id = 'ready', missing: string[] = []) {
      return {
        id,
        title: 'Омлет',
        source: 'user',
        image: null,
        subtitle: '20 мин.',
        description: 'Семейный рецепт',
        instructions: ['Разбейте яйца.', 'Приготовьте омлет.'],
        preparationMinutes: 20,
        ingredients: ['Яйца', ...missing],
        usedIngredients: ['Яйца'],
        missedIngredients: missing,
        usedIngredientCount: 1,
        missedIngredientCount: missing.length,
        expiringIngredientCount: 0,
        matchPercent: missing.length ? 50 : 100,
      };
    }

    it('refreshes stock before rolling, blocks double clicks and avoids immediate repeats', async () => {
      const { fixture, app } = await readyApp();
      vi.useFakeTimers();
      const response = new Subject<{ recipes: ReturnType<typeof suggestion>[] }>();
      apiService.getRecipeMatches.mockReturnValueOnce(response);
      try {
        const firstRoll = app.randomizeRecipe();
        await app.randomizeRecipe();
        expect(apiService.getRecipeMatches).toHaveBeenCalledTimes(1);
        expect(app.randomBusy()).toBe(true);
        response.next({ recipes: [suggestion('a'), suggestion('b')] });
        response.complete();
        await firstRoll;
        expect(app.randomRecipe()).toBeNull();
        expect(app.randomRolling()).toBe(true);
        vi.advanceTimersByTime(1350);
        const firstId = app.randomRecipe().id;
        expect(app.randomResultOpen()).toBe(true);
        apiService.getRecipeMatches.mockReturnValue(
          of({ recipes: [suggestion('a'), suggestion('b')] }),
        );
        await app.randomizeRecipe();
        vi.advanceTimersByTime(1350);
        expect(app.randomRecipe().id).not.toBe(firstId);
        expect(app.randomBusy()).toBe(false);
      } finally {
        fixture.destroy();
        vi.useRealTimers();
      }
    });

    it('shows no result on empty conditions or connection failure and cancels a roll on navigation', async () => {
      const { fixture, app } = await readyApp();
      vi.useFakeTimers();
      try {
        apiService.getRecipeMatches.mockReturnValue(
          of({ recipes: [suggestion('missing', ['Сыр'])] }),
        );
        await app.randomizeRecipe();
        expect(app.randomRecipe()).toBeNull();
        expect(app.randomError()).toContain('Нет подходящих');
        apiService.getRecipeMatches.mockReturnValue(of({ recipes: [suggestion()] }));
        await app.randomizeRecipe();
        app.setTab('fridge');
        vi.advanceTimersByTime(1350);
        expect(app.randomRecipe()).toBeNull();
        expect(app.randomBusy()).toBe(false);
        apiService.getRecipeMatches.mockReturnValue(throwError(() => new Error('offline')));
        await app.randomizeRecipe();
        expect(app.randomError()).toContain('подключение');
        expect(app.randomRolling()).toBe(false);
      } finally {
        fixture.destroy();
        vi.useRealTimers();
      }
    });

    it('respects reduced motion without delaying the result', async () => {
      const { fixture, app } = await readyApp();
      vi.useFakeTimers();
      const original = window.matchMedia;
      window.matchMedia = vi.fn().mockReturnValue({ matches: true });
      try {
        apiService.getRecipeMatches.mockReturnValue(of({ recipes: [suggestion()] }));
        await app.randomizeRecipe();
        vi.advanceTimersByTime(0);
        expect(app.randomRecipe()?.id).toBe('ready');
        expect(app.randomBusy()).toBe(false);
      } finally {
        window.matchMedia = original;
        fixture.destroy();
        vi.useRealTimers();
      }
    });

    it('opens the picked recipe in a modal, closes it and can reopen or navigate to its details', async () => {
      const { fixture, app } = await readyApp();
      // JSDOM does not implement the native dialog API. Browser checks cover focus and modality.
      const prototype = HTMLDialogElement.prototype;
      const descriptors = ['showModal', 'close'].map((name) =>
        Object.getOwnPropertyDescriptor(prototype, name),
      );
      Object.defineProperties(prototype, {
        showModal: {
          configurable: true,
          value(this: HTMLDialogElement) {
            this.open = true;
          },
        },
        close: {
          configurable: true,
          value(this: HTMLDialogElement) {
            this.open = false;
          },
        },
      });
      try {
        app.activeTab.set('pick');
        app.onboardingOpen.set(false);
        app.recipes.set([{ ...suggestion(), mine: true, liked: false, time: '20 мин.', tags: [] }]);
        app.randomRecipeId.set('ready');
        app.showRandomResult();
        fixture.detectChanges();
        await fixture.whenStable();
        const dialog = fixture.nativeElement.querySelector(
          '.random-result-dialog',
        ) as HTMLDialogElement;
        expect(dialog.open).toBe(true);
        expect(fixture.nativeElement.querySelector('.picker-screen > .random-result')).toBeNull();
        dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
        fixture.detectChanges();
        expect(app.randomResultOpen()).toBe(false);
        expect(app.randomRecipe()?.id).toBe('ready');
        app.showRandomResult();
        fixture.detectChanges();
        await fixture.whenStable();
        app.openRandomRecipe();
        fixture.detectChanges();
        expect(app.randomResultOpen()).toBe(false);
        expect(app.activeRecipe()?.id).toBe('ready');
      } finally {
        fixture.destroy();
        ['showModal', 'close'].forEach((name, index) => {
          const descriptor = descriptors[index];
          if (descriptor) Object.defineProperty(prototype, name, descriptor);
          else Reflect.deleteProperty(prototype, name);
        });
      }
    });

    it('rejects an old match response after inventory changes and refreshes an open recipe', async () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      const old = new Subject<{ recipes: ReturnType<typeof suggestion>[] }>();
      apiService.getRecipeMatches.mockReturnValueOnce(old);
      app.recipes.set([{ ...suggestion(), liked: true, mine: true }]);
      app.activeRecipe.set(app.recipes()[0]);
      const pending = app.refreshRecipeMatches();
      app.stateRevision++;
      apiService.getRecipeMatches.mockReturnValue(
        of({ recipes: [suggestion('ready', ['Молоко'])] }),
      );
      expect(await app.refreshRecipeMatches()).toBe(true);
      old.next({ recipes: [suggestion()] });
      old.complete();
      expect(await pending).toBe(false);
      expect(app.activeRecipe().missedIngredients).toEqual(['Молоко']);
      expect(app.recipes()[0].liked).toBe(true);
      fixture.destroy();
    });

    it('creates and edits real instructions, keeps raw ingredients and allows clearing an image', async () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.currentUser.set({ id: 'user-1' });
      apiService.createDish.mockReturnValue(of({ recipes: [suggestion()] }));
      app.openRecipeEditor();
      Object.assign(app.recipeForm, {
        title: ' Омлет ',
        ingredients: 'Яйца\nМолоко',
        instructions: 'Разбейте яйца.\nПриготовьте омлет.',
        preparationMinutes: 20,
      });
      await app.saveRecipe();
      expect(apiService.createDish).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Омлет',
          ingredients: ['Яйца', 'Молоко'],
          preparationMinutes: 20,
          instructions: ['Разбейте яйца.', 'Приготовьте омлет.'],
          imageUrl: null,
        }),
      );
      expect(app.recipes()[0].mine).toBe(true);
      expect(app.recipes()[0].preparationMinutes).toBe(20);
      app.openRecipeEditor({ ...app.recipes()[0], usedIngredients: ['Яйца 2 шт.'] });
      expect(app.recipeForm.ingredients).toBe('Яйца');
      app.recipeForm.imageUrl = '';
      apiService.updateRecipe.mockReturnValue(of({ recipes: [suggestion()] }));
      await app.saveRecipe();
      expect(apiService.updateRecipe).toHaveBeenCalledWith(
        'ready',
        expect.objectContaining({ imageUrl: null }),
      );
      fixture.destroy();
    });

    it('appends catalog pages in provider order, deduplicates cards and preserves retry position', async () => {
      const { fixture, app } = await readyApp();
      apiService.getRecipes.mockReturnValueOnce(
        of({ recipes: [suggestion('first')], nextOffset: 20, source: 'remote' }),
      );
      await app.loadRecipeCatalog();
      app.toggleRecipeLike('first');
      apiService.getRecipes.mockReturnValueOnce(throwError(() => new Error('offline')));
      await app.loadMoreRecipes();
      expect(app.catalogNextOffset()).toBe(20);
      expect(app.catalogLoadFailed()).toBe(true);
      expect(app.recipeList().map((r: any) => r.id)).toEqual(['first']);
      apiService.getRecipes.mockReturnValueOnce(
        of({
          recipes: [suggestion('first'), suggestion('second')],
          nextOffset: null,
          source: 'remote',
        }),
      );
      await app.loadMoreRecipes();
      expect(apiService.getRecipes).toHaveBeenLastCalledWith('', 20, 'remote');
      expect(app.recipeList().map((r: any) => r.id)).toEqual(['first', 'second']);
      expect(app.recipes().find((r: any) => r.id === 'first').liked).toBe(true);
      const calls = apiService.getRecipes.mock.calls.length;
      await app.loadMoreRecipes();
      expect(apiService.getRecipes).toHaveBeenCalledTimes(calls);
      fixture.destroy();
    });

    it('ignores an older search response and keeps the newest catalog result', async () => {
      const { fixture, app } = await readyApp();
      const old = new Subject<any>();
      apiService.getRecipes.mockReturnValueOnce(old);
      const pending = app.loadRecipeCatalog();
      app.recipeSearch.set('суп');
      apiService.getRecipes.mockReturnValueOnce(
        of({ recipes: [suggestion('soup')], nextOffset: null, source: 'remote' }),
      );
      await app.loadRecipeCatalog();
      old.next({ recipes: [suggestion('outdated')], nextOffset: 20, source: 'remote' });
      old.complete();
      await pending;
      expect(apiService.getRecipes).toHaveBeenLastCalledWith('суп', 0, 'auto');
      expect(app.recipeList().map((r: any) => r.id)).toEqual(['soup']);
      expect(app.catalogNextOffset()).toBeNull();
      fixture.destroy();
    });

    it('debounces search input and clears the pending search on session reset', async () => {
      const { fixture, app } = await readyApp();
      vi.useFakeTimers();
      try {
        apiService.clearSessionToken = vi.fn();
        app.setRecipeSearch('с');
        app.setRecipeSearch('суп');
        await vi.advanceTimersByTimeAsync(349);
        expect(apiService.getRecipes).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        expect(apiService.getRecipes).toHaveBeenCalledTimes(1);
        expect(apiService.getRecipes).toHaveBeenLastCalledWith('суп', 0, 'auto');
        app.setRecipeSearch('паста');
        app.resetSession();
        await vi.advanceTimersByTimeAsync(400);
        expect(apiService.getRecipes).toHaveBeenCalledTimes(1);
        expect(app.catalogIds()).toBeNull();
      } finally {
        vi.useRealTimers();
        fixture.destroy();
      }
    });

    it('does not let a slow catalog request restore old ingredient availability after a mutation', async () => {
      const { fixture, app } = await readyApp();
      const old = new Subject<{ recipes: ReturnType<typeof suggestion>[] }>();
      apiService.getRecipes.mockReturnValue(old);
      const pending = app.loadRecipeCatalog();
      app.stateRevision++;
      apiService.getRecipeMatches.mockReturnValue(of({ recipes: [suggestion('ready', ['Сыр'])] }));
      old.next({ recipes: [suggestion()] });
      old.complete();
      await pending;
      expect(app.recipes()[0].missedIngredients).toEqual(['Сыр']);
      fixture.destroy();
    });

    it('does not open an editor for catalog recipes or submit a recipe without steps', async () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.openRecipeEditor({ ...suggestion(), mine: false });
      expect(app.recipeEditorOpen()).toBe(false);
      app.openRecipeEditor();
      Object.assign(app.recipeForm, { title: 'Омлет', ingredients: 'Яйца', instructions: '' });
      await app.saveRecipe();
      expect(apiService.createDish).not.toHaveBeenCalled();
      expect(app.recipeEditorError()).toContain('шаги');
      fixture.destroy();
    });

    it('renders ingredient labels for available and missing products and replaces the dishes tab', async () => {
      const fixture = TestBed.createComponent(App);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const app = fixture.componentInstance as any;
      app.stopRealtimeRefresh();
      app.loading.set(false);
      app.onboardingOpen.set(false);
      app.currentUser.set({ id: 'user-1', displayName: 'Тест', householdId: 'household-1' });
      app.activeTab.set('recipes');
      app.activeRecipe.set({
        ...suggestion('ready', ['Молоко']),
        mine: true,
        tags: [],
        time: '20 мин.',
      });
      fixture.detectChanges();
      expect(
        fixture.nativeElement.querySelector('.recipe-ingredient.available').textContent,
      ).toContain('Яйца');
      expect(
        fixture.nativeElement.querySelector('.recipe-ingredient.missing').textContent,
      ).toContain('Молоко');
      expect(app.tabs.map((tab: { id: string }) => tab.id)).toContain('pick');
      expect(app.tabs.map((tab: { id: string }) => tab.id)).not.toContain('dishes');
      fixture.destroy();
    });

    function recipe(
      id: string,
      title: string,
      options: {
        missed?: string[];
        used?: string[];
        mine?: boolean;
        liked?: boolean;
        expiring?: number;
        match?: number;
      } = {},
    ) {
      return {
        id,
        title,
        time: '20 минут',
        tags: [],
        liked: options.liked ?? false,
        mine: options.mine ?? false,
        usedIngredients: options.used ?? [],
        missedIngredients: options.missed ?? [],
        expiringIngredientCount: options.expiring ?? 0,
        matchPercent: options.match ?? 0,
      };
    }

    it('matches products across the saved database outside the loaded catalog page', async () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.catalogIds.set(['cake']);
      apiService.getRecipeMatches.mockReturnValue(of({ recipes: [
        recipe('pasta', 'Паста', { used: ['Томат'], missed: ['Сыр'] }),
        recipe('omelet', 'Омлет', { used: ['Яйца'] }),
        recipe('cake', 'Торт', { missed: ['Мука'] }),
      ] }));
      app.selectRecipeTab('available');
      await app.refreshRecipeMatches();
      expect(apiService.getRecipeMatches).toHaveBeenCalledOnce();
      expect(app.recipeList().map((item: any) => item.id)).toEqual(['omelet', 'pasta']);
      app.setRecipeSearch('томат');
      expect(app.recipeList().map((item: any) => item.id)).toEqual(['pasta']);
      expect(apiService.getRecipes).not.toHaveBeenCalled();
      expect(app.recipeMatchesLoading()).toBe(false);
      fixture.destroy();
    });

    it('keeps saved imports in favorites without mixing them into home suggestions', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      const imported = {
        ...recipe('old', 'Импорт', { used: ['Яйца'], liked: true }),
        source: 'spoonacular-catalog',
      };
      const home = { ...recipe('home', 'Омлет', { used: ['Яйца'] }), source: 'catalog' };
      app.recipes.set([imported, home]);
      expect(app.recipeList()).toEqual([home]);
      app.activeRecipeTab.set('available');
      expect(app.recipeList()).toEqual([home]);
      app.activeRecipeTab.set('likes');
      expect(app.recipeList()).toEqual([imported]);
      fixture.destroy();
    });

    it('searches recipes and applies availability and ownership filters', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.recipes.set([
        recipe('omelet', 'Омлет', { used: ['Яйца', 'Сыр'], expiring: 1, match: 100 }),
        recipe('pasta', 'Паста', { used: ['Томат'], missed: ['Сыр'], match: 50 }),
        recipe('soup', 'Мой суп', { mine: true, liked: true, missed: ['Лук', 'Морковь'] }),
        recipe('cake', 'Торт', { missed: ['Мука', 'Сахар', 'Масло'] }),
      ]);

      app.recipeSearch.set('сыр');
      expect(app.recipeList().map((item: any) => item.id)).toEqual(['omelet', 'pasta']);
      app.recipeSearch.set('');
      app.activeRecipeTab.set('available');
      expect(app.recipeList().map((item: any) => item.id)).toEqual(['omelet', 'pasta']);
      app.activeRecipeTab.set('mine');
      expect(app.recipeList().map((item: any) => item.id)).toEqual(['soup']);
      app.activeRecipeTab.set('likes');
      expect(app.recipeList().map((item: any) => item.id)).toEqual(['soup']);
      fixture.destroy();
    });

    it('adds only server-approved missing ingredients to local shopping state', async () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      const shoppingItem = {
        id: 'shopping-cheese',
        name: 'Сыр',
        quantity: 1,
        unit: 'шт.',
        category: 'products',
        checked: false,
        createdAt: '2026-09-20T00:00:00.000Z',
        updatedAt: '2026-09-20T00:00:00.000Z',
      };
      apiService.addRecipeIngredientsToShopping.mockReturnValue(
        of({ items: [shoppingItem], addedCount: 1, skippedCount: 1 }),
      );

      await app.addMissingIngredientsToShopping('recipe-1', ['Сыр', 'Молоко']);

      expect(apiService.addRecipeIngredientsToShopping).toHaveBeenCalledWith('recipe-1');
      expect(app.shoppingItems()).toEqual([shoppingItem]);
      expect(app.toastMessage()).toBe('Добавлено в покупки: 1');
      fixture.destroy();
    });

    it('removes a user recipe from dishes and recipes after API deletion', async () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      app.recipes.set([recipe('mine-1', 'Мой суп', { mine: true })]);
      app.userDishIdeas.set([{ id: 'mine-1', title: 'Мой суп' }]);

      await app.deleteUserDish('mine-1');

      expect(apiService.deleteDish).toHaveBeenCalledWith('mine-1');
      expect(app.recipes()).toEqual([]);
      expect(app.userDishIdeas()).toEqual([]);
      fixture.destroy();
    });
  });

  describe('card gestures', () => {
    async function renderCard(category = 'products', expiresAt: string | null = null) {
      const fixture = TestBed.createComponent(App);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const app = fixture.componentInstance as any;
      await app.initializeSession();
      app.stopRealtimeRefresh();
      app.currentUser.set({ id: 'user-1', displayName: 'Test', householdId: 'household-1' });
      app.loading.set(false);
      app.onboardingOpen.set(false);
      app.activeCategory.set(category);
      app.fridgeItems.set([
        {
          id: 'swipe-1',
          name: 'Test item',
          category,
          quantity: 1,
          unit: 'шт.',
          expiresAt,
          reminderDays: 1,
          autoAddToShopping: false,
        },
      ]);
      fixture.detectChanges();
      const card = fixture.nativeElement.querySelector('[data-swipe-id="swipe-1"]') as HTMLElement;
      expect(card).toBeTruthy();
      return { fixture, card, app };
    }

    function touch(target: Element, type: string, x: number, y: number, count = 1) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      const points = Array.from({ length: count }, (_, identifier) => ({
        identifier,
        clientX: x,
        clientY: y,
      }));
      Object.defineProperty(event, 'touches', {
        value: Object.assign(points, { item: (i: number) => points[i] }),
      });
      target.dispatchEvent(event);
      return event;
    }

    for (const category of ['products', 'household', 'medicine']) {
      it(`moves ${category} to shopping on release without clicking or confirming`, async () => {
        const { fixture, card, app } = await renderCard(category);
        const confirm = vi.spyOn(window, 'confirm').mockClear();
        const content = card.querySelector('h3')!;
        touch(content, 'touchstart', 100, 150);
        const move = touch(content, 'touchmove', 190, 158);
        await fixture.whenStable();
        expect(move.defaultPrevented).toBe(true);
        expect(card.style.transform).toContain('translate3d(90px,');
        expect(card.classList.contains('is-swiping')).toBe(true);
        touch(content, 'touchend', 190, 158, 0);
        await fixture.whenStable();
        await vi.waitFor(() => expect(card.isConnected).toBe(false));
        expect(apiService.moveFridgeToShopping).toHaveBeenCalledExactlyOnceWith('swipe-1');
        expect(apiService.deleteFridgeItem).not.toHaveBeenCalled();
        expect(app.shoppingItems()).toEqual([expect.objectContaining({ id: 'moved-1' })]);
        expect(fixture.nativeElement.querySelector('.ticket-dialog')).toBeNull();
        expect(confirm).not.toHaveBeenCalled();
        fixture.destroy();
      });
    }

    it('deletes an expired item on release without a click or confirmation', async () => {
      const { fixture, card } = await renderCard('products', '2020-01-01');
      const confirm = vi.spyOn(window, 'confirm').mockClear();
      touch(card, 'touchstart', 200, 150);
      touch(card, 'touchmove', 90, 160);
      touch(card, 'touchend', 90, 160, 0);
      await fixture.whenStable();
      await vi.waitFor(() => expect(card.isConnected).toBe(false));
      expect(apiService.deleteFridgeItem).toHaveBeenCalledExactlyOnceWith('swipe-1');
      expect(apiService.moveFridgeToShopping).not.toHaveBeenCalled();
      expect(confirm).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('leaves vertical scrolling native and locks its direction', async () => {
      const { fixture, card } = await renderCard();
      const scroll = vi.spyOn(window, 'scrollBy');
      touch(card, 'touchstart', 100, 150);
      expect(touch(card, 'touchmove', 103, 180).defaultPrevented).toBe(false);
      expect(touch(card, 'touchmove', 200, 190).defaultPrevented).toBe(false);
      touch(card, 'touchend', 200, 190, 0);
      await fixture.whenStable();
      expect(card.style.transform).toContain('translate3d(0px,');
      expect(scroll).not.toHaveBeenCalled();
      expect(apiService.deleteFridgeItem).not.toHaveBeenCalled();
      expect(apiService.moveFridgeToShopping).not.toHaveBeenCalled();
      scroll.mockRestore();
      fixture.destroy();
    });

    it('ignores duplicate touch pointer cancellation until touchend', async () => {
      const { fixture, card } = await renderCard();
      touch(card, 'touchstart', 100, 150);
      touch(card, 'touchmove', 130, 153);
      const cancel = new Event('pointercancel', { bubbles: true });
      Object.defineProperty(cancel, 'pointerType', { value: 'touch' });
      card.dispatchEvent(cancel);
      touch(card, 'touchmove', 190, 155);
      touch(card, 'touchend', 190, 155, 0);
      await fixture.whenStable();
      await vi.waitFor(() => expect(card.isConnected).toBe(false));
      expect(apiService.moveFridgeToShopping).toHaveBeenCalledTimes(1);
      fixture.destroy();
    });

    for (const finish of ['touchcancel', 'multitouch', 'short']) {
      it(`returns the card to rest after ${finish}`, async () => {
        const { fixture, card } = await renderCard();
        touch(card, 'touchstart', 100, 150);
        touch(card, 'touchmove', finish === 'short' ? 120 : 190, 153);
        if (finish === 'multitouch') touch(card, 'touchstart', 190, 153, 2);
        touch(card, finish === 'touchcancel' ? 'touchcancel' : 'touchend', 190, 153, 0);
        await fixture.whenStable();
        expect(card.style.transform).toContain('translate3d(0px,');
        expect(card.parentElement!.classList.contains('swipe-shopping')).toBe(false);
        expect(apiService.moveFridgeToShopping).not.toHaveBeenCalled();
        expect(apiService.deleteFridgeItem).not.toHaveBeenCalled();
        fixture.destroy();
      });
    }

    it('keeps the menu button clickable without starting a swipe', async () => {
      const { fixture, card } = await renderCard();
      const menu = card.querySelector('.menu-button') as HTMLButtonElement;
      touch(menu, 'touchstart', 100, 150);
      touch(menu, 'touchmove', 190, 153);
      touch(menu, 'touchend', 190, 153, 0);
      menu.click();
      await fixture.whenStable();
      expect(card.style.transform).toContain('translate3d(0px,');
      expect(fixture.nativeElement.querySelector('.ticket-dialog')).toBeTruthy();
      fixture.destroy();
    });

    it('sends only one request while a move is pending', async () => {
      const { fixture, card } = await renderCard();
      const pending = new Subject<any>();
      apiService.moveFridgeToShopping.mockReturnValue(pending);
      touch(card, 'touchstart', 100, 150);
      touch(card, 'touchmove', 200, 150);
      touch(card, 'touchend', 200, 150, 0);
      touch(card, 'touchend', 200, 150, 0);
      touch(card, 'touchstart', 100, 150);
      touch(card, 'touchmove', 200, 150);
      touch(card, 'touchend', 200, 150, 0);
      expect(apiService.moveFridgeToShopping).toHaveBeenCalledTimes(1);
      expect(card.isConnected).toBe(true);
      pending.next({ id: 'moved-1' });
      pending.complete();
      await vi.waitFor(() => expect(card.isConnected).toBe(false));
      fixture.destroy();
    });

    for (const direction of [1, -1]) {
      it(`restores the card on a failed ${direction === 1 ? 'move' : 'delete'} and allows retry`, async () => {
        const { fixture, card, app } = await renderCard();
        const method =
          direction === 1 ? apiService.moveFridgeToShopping : apiService.deleteFridgeItem;
        method.mockReturnValueOnce(throwError(() => new Error('offline')));
        touch(card, 'touchstart', 150, 150);
        touch(card, 'touchmove', 150 + direction * 100, 150);
        touch(card, 'touchend', 150 + direction * 100, 150, 0);
        await vi.waitFor(() => expect(app.committingSwipe()).toBeNull());
        await fixture.whenStable();
        expect(card.isConnected).toBe(true);
        expect(card.style.transform).toContain('translate3d(0px,');
        expect(app.shoppingItems()).toEqual([]);
        expect(app.apiError()).toBeTruthy();
        touch(card, 'touchstart', 150, 150);
        touch(card, 'touchmove', 150 + direction * 100, 150);
        touch(card, 'touchend', 150 + direction * 100, 150, 0);
        await vi.waitFor(() => expect(card.isConnected).toBe(false));
        expect(method).toHaveBeenCalledTimes(2);
        fixture.destroy();
      });
    }

    it('does not resurrect a moved item when an older refresh finishes', async () => {
      const { fixture, card, app } = await renderCard();
      const staleItems = app.fridgeItems();
      const pending = new Subject<any>();
      apiService.getState.mockReturnValueOnce(pending);
      const refresh = app.refreshState();
      touch(card, 'touchstart', 100, 150);
      touch(card, 'touchmove', 200, 150);
      touch(card, 'touchend', 200, 150, 0);
      await vi.waitFor(() => expect(card.isConnected).toBe(false));
      pending.next({
        fridgeItems: staleItems,
        shoppingItems: [],
        household: { id: 'household-1', name: 'Test' },
      });
      pending.complete();
      await refresh;
      expect(app.fridgeItems()).toEqual([]);
      expect(app.shoppingItems()).toHaveLength(1);
      fixture.destroy();
    });
  });
});
