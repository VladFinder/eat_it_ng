import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import type { ApiService } from './api.service';
import { dateIn, demoDishes, DemoDish, dinnerId } from './demo-data';
import type {
  AppNotification,
  AuthUser,
  FridgeInput,
  FridgeItem,
  Household,
  ItemCategory,
  MealPlanEntry,
  NotificationPreferences,
  RecipeInput,
  RecipeSuggestion,
  ShoppingInput,
  ShoppingItem,
  Unit,
} from './models';

const normalize = (name: string) => name.trim().toLowerCase().replaceAll('ё', 'е');
const now = () => new Date().toISOString();

function artwork(dish: DemoDish): string {
  const type = dish.mealTypes?.[0];
  const illustration =
    type === 'salad' || type === 'sauce'
      ? 'greens'
      : type === 'soup'
        ? 'soup'
        : type === 'dessert' || type === 'drink' || dish.id === 'demo-pancake'
          ? 'fruit'
          : type === 'breakfast'
            ? 'egg'
            : 'pasta';
  return '/demo-plate.svg#' + illustration;
}
const user: AuthUser = {
  id: 'guest',
  displayName: 'Алексей',
  email: 'alex@example.test',
  householdId: 'demo',
  authProvider: 'demo',
};

function product(
  name: string,
  quantity: number,
  unit: Unit,
  days: number | null,
  category: ItemCategory = 'products',
): FridgeInput {
  return {
    name,
    quantity,
    unit,
    category,
    reminderDays: 1,
    autoAddToShopping: false,
    expiresAt: days === null ? null : dateIn(days),
  };
}

// One instance per bootstrap. No HttpClient, inherited endpoints or shared mutable fixture.
@Injectable()
export class DemoApiService implements Partial<ApiService> {
  private sequence = 0;
  private stamp() {
    return { id: 'local-' + ++this.sequence, createdAt: now(), updatedAt: now() };
  }

  private home: Household = {
    id: 'demo',
    name: 'Дом Анны и Алексея',
    members: [user, { ...user, id: 'anna', displayName: 'Анна', email: 'anna@example.test' }],
    subscription: {
      plan: 'plus',
      status: 'active',
      provider: 'demo',
      isPlus: true,
      currentPeriodEnd: null,
    },
  };
  private stock: FridgeItem[] = [
    product('Молоко', 1, 'л', 1),
    product('Яйца', 8, 'шт.', 9),
    product('Помидоры', 4, 'шт.', 3),
    product('Сыр', 200, 'г', 7),
    product('Куриное филе', 500, 'г', 1),
    product('Макароны', 400, 'г', 180),
    product('Рис', 1, 'кг', null),
    product('Морковь', 3, 'шт.', 10),
    product('Яблоки', 4, 'шт.', 6),
    product('Овсянка', 300, 'г', 60),
    product('Средство для посуды', 1, 'бут.', null, 'household'),
    product('Губки', 3, 'шт.', null, 'household'),
    product('Пластырь', 1, 'упак.', 120, 'medicine'),
  ].map((input) => ({ ...input, ...this.stamp() }));
  private purchases: ShoppingItem[] = ['Хлеб', 'Огурцы', 'Чай'].map((name, i) => ({
    ...this.stamp(),
    name,
    quantity: 1,
    unit: 'шт.',
    category: 'products',
    checked: i === 2,
  }));
  private dishes = demoDishes();
  private plan: MealPlanEntry[] = [];
  private notices: AppNotification[] = [
    {
      id: 'milk',
      type: 'expiry',
      title: 'Молоко годно до завтра',
      body: 'Можно приготовить омлет с сыром.',
      readAt: null,
      data: { fridgeItemId: this.stock[0].id, expiresAt: dateIn(1) },
      createdAt: now(),
    },
    {
      id: 'bread',
      type: 'shopping',
      title: 'Анна добавила хлеб',
      body: 'Список покупок обновлён.',
      readAt: now(),
      data: null,
      createdAt: now(),
    },
  ];
  private preferences: NotificationPreferences = {
    notifyExpiry: true,
    notifyShopping: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };

  constructor() {
    this.planMeal({ dishId: 'demo-omelette', date: dateIn(0), mealType: 'breakfast' });
    this.planMeal({ dishId: dinnerId, date: dateIn(0), mealType: 'dinner' });
    this.planMeal({ dishId: 'demo-rice', date: dateIn(1), mealType: 'lunch' });
  }

  me() {
    return of({ user });
  }
  getState() {
    return of({ fridgeItems: this.stock, shoppingItems: this.purchases, household: this.home });
  }
  getSupportTickets() {
    return of({ tickets: [] });
  }
  renameHousehold(name: string) {
    this.home = { ...this.home, name };
    return of(this.home);
  }
  getNotifications() {
    return of({
      notifications: this.notices,
      unreadCount: this.notices.filter((n) => !n.readAt).length,
    });
  }
  markNotification(id: string, read: boolean) {
    const notice = { ...this.notices.find((n) => n.id === id)!, readAt: read ? now() : null };
    this.notices = this.notices.map((n) => (n.id === id ? notice : n));
    return of(notice);
  }
  getNotificationPreferences() {
    return of(this.preferences);
  }
  updateNotificationPreferences(value: NotificationPreferences) {
    this.preferences = value;
    return of(value);
  }

  createFridgeItem(input: FridgeInput) {
    const item = { ...input, ...this.stamp() };
    this.stock = [item, ...this.stock];
    return of(item);
  }
  updateFridgeItem(id: string, input: Partial<FridgeInput>) {
    const item = { ...this.stock.find((i) => i.id === id)!, ...input, updatedAt: now() };
    this.stock = this.stock.map((i) => (i.id === id ? item : i));
    return of(item);
  }
  deleteFridgeItem(id: string) {
    this.stock = this.stock.filter((i) => i.id !== id);
    return of(undefined);
  }
  consumeFridgeItem(id: string, amount: number) {
    const quantity = this.stock.find((i) => i.id === id)!.quantity - amount;
    if (quantity <= 0) this.deleteFridgeItem(id);
    else this.updateFridgeItem(id, { quantity });
    return of({ removed: quantity <= 0, item: this.stock.find((i) => i.id === id) ?? null });
  }
  moveFridgeToShopping(id: string) {
    const { name, unit, category, quantity } = this.stock.find((i) => i.id === id)!;
    this.deleteFridgeItem(id);
    return this.createShoppingItem({ name, unit, category, quantity });
  }
  private addPurchase(input: ShoppingInput) {
    const item: ShoppingItem = { category: 'products', ...input, ...this.stamp(), checked: false };
    this.purchases = [item, ...this.purchases];
    return item;
  }
  createShoppingItem(input: ShoppingInput) {
    return of(this.addPurchase(input));
  }
  updateShoppingItem(id: string, input: Parameters<ApiService['updateShoppingItem']>[1]) {
    const item = { ...this.purchases.find((i) => i.id === id)!, ...input, updatedAt: now() };
    this.purchases = this.purchases.map((i) => (i.id === id ? item : i));
    return of(item);
  }
  deleteShoppingItem(id: string) {
    this.purchases = this.purchases.filter((i) => i.id !== id);
    return of(undefined);
  }
  moveShoppingToFridge(id: string, input: Parameters<ApiService['moveShoppingToFridge']>[1]) {
    const item = this.purchases.find((i) => i.id === id)!;
    this.deleteShoppingItem(id);
    return this.createFridgeItem({
      name: item.name,
      quantity: input.quantity ?? item.quantity ?? 1,
      unit: input.unit ?? item.unit ?? 'шт.',
      category: input.category ?? item.category,
      expiresAt: input.expiresAt,
      reminderDays: input.reminderDays ?? 1,
      autoAddToShopping: false,
    });
  }
  clearCompletedShoppingItems() {
    const count = this.purchases.length;
    this.purchases = this.purchases.filter((i) => !i.checked);
    return of({ deleted: count - this.purchases.length });
  }

  private match(dish: DemoDish): RecipeSuggestion {
    const usedIngredients: string[] = [];
    const missedIngredients: string[] = [];
    let expiringIngredientCount = 0;
    for (const name of dish.ingredients) {
      const item = this.stock.find(
        (i) =>
          i.category === 'products' &&
          normalize(i.name) === normalize(name) &&
          (!i.expiresAt || i.expiresAt >= dateIn(0)),
      );
      if (item?.expiresAt && item.expiresAt <= dateIn(item.reminderDays)) expiringIngredientCount++;
      (item ? usedIngredients : missedIngredients).push(name);
    }
    return {
      ...dish,
      image: artwork(dish),
      subtitle: dish.preparationMinutes ? dish.preparationMinutes + ' мин' : null,
      usedIngredients,
      missedIngredients,
      expiringIngredientCount,
      usedIngredientCount: usedIngredients.length,
      missedIngredientCount: missedIngredients.length,
      matchPercent: Math.round((100 * usedIngredients.length) / dish.ingredients.length),
    };
  }
  getRecipeMatches() {
    return of({ recipes: this.dishes.map((d) => this.match(d)) });
  }
  getRecipes(query = '') {
    const recipes = this.dishes
      .filter(
        (d) =>
          d.source === 'catalog' &&
          normalize([d.title, ...d.ingredients].join(' ')).includes(normalize(query)),
      )
      .map((d) => this.match(d));
    return of({ recipes, source: 'local' as const, nextOffset: null, limited: false });
  }
  getRecipeDetails(id: string) {
    const dish = this.dishes.find((d) => d.id === id);
    return of({ recipe: dish ? this.match(dish) : null });
  }
  getRecipeSuggestions() {
    return of({
      recipes: this.dishes.map((d) => this.match(d)).filter((d) => d.missedIngredientCount <= 2),
      ingredients: this.stock.map((i) => i.name),
    });
  }
  getDishes() {
    return of({
      recipes: this.dishes.filter((d) => d.source === 'user').map((d) => this.match(d)),
      ingredients: [],
    });
  }
  createDish(input: RecipeInput) {
    this.dishes.unshift({ ...input, id: this.stamp().id, source: 'user' });
    return this.getDishes();
  }
  updateRecipe(id: string, input: RecipeInput) {
    this.dishes = this.dishes.map((d) => (d.id === id ? { ...d, ...input } : d));
    this.plan = this.plan.map((entry) =>
      entry.dish.id === id ? { ...entry, dish: { ...entry.dish, title: input.title } } : entry,
    );
    return this.getDishes();
  }
  deleteDish(id: string) {
    this.dishes = this.dishes.filter((d) => d.id !== id);
    this.plan = this.plan.filter((entry) => entry.dish.id !== id);
    return of(undefined);
  }
  addRecipeIngredientsToShopping(id: string) {
    const names = this.match(this.dishes.find((d) => d.id === id)!).missedIngredients;
    const items: ShoppingItem[] = [];
    for (const name of names) {
      if (!this.purchases.some((i) => !i.checked && normalize(i.name) === normalize(name))) {
        items.push(this.addPurchase({ name, quantity: 1, unit: 'упак.' }));
      }
    }
    return of({ items, addedCount: items.length, skippedCount: names.length - items.length });
  }
  getMealPlan() {
    return of({ entries: this.plan });
  }
  planMeal(input: Parameters<ApiService['planMeal']>[0]) {
    const selected = this.dishes.find((d) => d.id === input.dishId)!;
    const { id, title, source } = selected;
    const entry = {
      ...this.stamp(),
      date: input.date,
      mealType: input.mealType,
      dish: { id, title, source, image: artwork(selected), subtitle: null },
    };
    this.plan = [
      ...this.plan.filter((e) => e.date !== input.date || e.mealType !== input.mealType),
      entry,
    ];
    return of(entry);
  }
  deletePlannedMeal(id: string) {
    this.plan = this.plan.filter((e) => e.id !== id);
    return of(undefined);
  }
}
