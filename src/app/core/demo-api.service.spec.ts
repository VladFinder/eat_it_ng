import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { DemoApiService } from './demo-api.service';
import { dateIn, dinnerId } from './demo-data';

describe('DemoApiService', () => {
  it('uses separate homes and recalculates matches after moving groceries', async () => {
    const api = new DemoApiService();
    const fresh = new DemoApiService();
    const pasta = async (service: DemoApiService) =>
      (await firstValueFrom(service.getRecipeDetails(dinnerId))).recipe!;
    expect((await pasta(api)).missedIngredients).toEqual(['Сливки']);
    const result = await firstValueFrom(api.addRecipeIngredientsToShopping(dinnerId));
    expect(result.items.map((i) => i.name)).toEqual(['Сливки']);
    expect((await firstValueFrom(api.addRecipeIngredientsToShopping(dinnerId))).addedCount).toBe(0);
    const added = await firstValueFrom(
      api.moveShoppingToFridge(result.items[0].id, {
        expiresAt: dateIn(1),
      }),
    );
    expect((await pasta(api)).missedIngredients).toEqual([]);
    expect((await pasta(fresh)).missedIngredients).toEqual(['Сливки']);
    await firstValueFrom(api.consumeFridgeItem(added.id, 1));
    expect((await pasta(api)).missedIngredients).toEqual(['Сливки']);
  });

  it('keeps recipe edits, planning and deletion within the tab', async () => {
    const api = new DemoApiService();
    const dish = { title: 'Салат', ingredients: ['помидоры'], instructions: ['Нарезать'] };
    const created = (await firstValueFrom(api.createDish(dish))).recipes[0];
    expect(created.missedIngredientCount).toBe(0);
    const slot = { date: dateIn(0), mealType: 'dinner' as const };
    await firstValueFrom(api.planMeal({ ...slot, dishId: created.id }));
    await firstValueFrom(api.updateRecipe(created.id, { ...dish, title: 'Мой салат' }));
    const entries = (await firstValueFrom(api.getMealPlan())).entries;
    expect(
      entries
        .filter((e) => e.mealType === slot.mealType && e.date === slot.date)
        .map((e) => e.dish.title),
    ).toEqual(['Мой салат']);
    await firstValueFrom(api.deleteDish(created.id));
    expect(
      (await firstValueFrom(api.getMealPlan())).entries.some((e) => e.dish.id === created.id),
    ).toBe(false);
  });

  it('checks stock on each meal date and keeps week shopping local and repeatable', async () => {
    const api = new DemoApiService();
    const from = dateIn(7);
    expect((await firstValueFrom(api.getMealPlan(from))).entries).toHaveLength(0);
    for (const days of [7, 13]) {
      await firstValueFrom(
        api.planMeal({ dishId: 'demo-omelette', date: dateIn(days), mealType: 'breakfast' }),
      );
    }
    const result = await firstValueFrom(api.addWeekToShopping(from));
    expect(result.items.filter((item) => item.name === 'Молоко')).toHaveLength(1);
    expect(result.items.some((item) => item.name === 'Сливки')).toBe(false);
    expect((await firstValueFrom(api.addWeekToShopping(from))).addedCount).toBe(0);
    expect((await firstValueFrom(new DemoApiService().getMealPlan(from))).entries).toHaveLength(0);
  });
});
