import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Observable } from 'rxjs';
import {
  AppState,
  BarcodeLookupResult,
  AppNotification,
  AuthProviders,
  AuthResponse,
  NativeOAuthAttempt,
  NativeOAuthResult,
  AuthUser,
  DevSummary,
  DevUser,
  DevRecipe,
  DevProduct,
  RecipeTranslationInput,
  FeedbackItem,
  FridgeInput,
  FridgeItem,
  Household,
  ItemCategory,
  MealPlanEntry,
  MealType,
  NotificationPreferences,
  RecipeShoppingResult,
  RecipeSuggestion,
  RecipeCatalogPage,
  RecipeInput,
  ShoppingInput,
  ShoppingItem,
  SupportMessage,
  SupportTicket,
  Unit,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = Capacitor.isNativePlatform() ? 'https://homie-web.app/api' : '/api';
  private readonly tokenKey = 'eat-it.session-token';

  lookupBarcode(code: string): Observable<BarcodeLookupResult> {
    return this.http.get<BarcodeLookupResult>(
      `${this.baseUrl}/barcodes/${encodeURIComponent(code)}`, this.options(),
    );
  }

  register(input: {
    displayName: string;
    email: string;
    password: string;
  }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/register`, input, {
      withCredentials: true,
    });
  }

  login(input: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, input, {
      withCredentials: true,
    });
  }

  me(): Observable<{ user: AuthUser }> {
    return this.http.get<{ user: AuthUser }>(`${this.baseUrl}/auth/me`, this.options());
  }

  logout(): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.baseUrl}/auth/logout`, {}, this.options());
  }

  deleteAccount(): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.baseUrl}/auth/account`, this.options());
  }

  getSupportTickets(): Observable<{ tickets: SupportTicket[] }> {
    return this.http.get<{ tickets: SupportTicket[] }>(
      `${this.baseUrl}/support/tickets`,
      this.options(),
    );
  }

  createSupportTicket(input: { subject: string; message: string }): Observable<SupportTicket> {
    return this.http.post<SupportTicket>(`${this.baseUrl}/support/tickets`, input, this.options());
  }

  getSupportMessages(
    ticketId: string,
  ): Observable<{ ticket: SupportTicket; messages: SupportMessage[] }> {
    return this.http.get<{ ticket: SupportTicket; messages: SupportMessage[] }>(
      `${this.baseUrl}/support/tickets/${ticketId}/messages`,
      this.options(),
    );
  }

  sendSupportMessage(ticketId: string, message: string): Observable<SupportMessage> {
    return this.http.post<SupportMessage>(
      `${this.baseUrl}/support/tickets/${ticketId}/messages`,
      { message },
      this.options(),
    );
  }

  createFeedback(input: {
    type: 'idea' | 'bug' | 'other';
    message: string;
  }): Observable<FeedbackItem> {
    return this.http.post<FeedbackItem>(`${this.baseUrl}/feedback`, input, this.options());
  }

  getDevSummary(): Observable<DevSummary> {
    return this.http.get<DevSummary>(`${this.baseUrl}/dev/summary`, this.options());
  }

  getDevUsers(): Observable<{ users: DevUser[] }> {
    return this.http.get<{ users: DevUser[] }>(`${this.baseUrl}/dev/users`, this.options());
  }

  updateDevUserSubscription(
    id: string,
    active: boolean,
    periodEnd?: string | null,
  ): Observable<{ user: DevUser; household: Household }> {
    return this.http.patch<{ user: DevUser; household: Household }>(
      `${this.baseUrl}/dev/users/${encodeURIComponent(id)}/subscription`,
      { active, periodEnd: periodEnd ?? null },
      this.options(),
    );
  }

  getDevSupportTickets(
    filter = 'all',
    offset = 0,
  ): Observable<{ tickets: SupportTicket[]; nextOffset: number | null }> {
    return this.http.get<{ tickets: SupportTicket[]; nextOffset: number | null }>(
      `${this.baseUrl}/dev/support/tickets?filter=${encodeURIComponent(filter)}&offset=${offset}`,
      this.options(),
    );
  }

  getDevSupportMessages(
    ticketId: string,
  ): Observable<{ ticket: SupportTicket; messages: SupportMessage[] }> {
    return this.http.get<{ ticket: SupportTicket; messages: SupportMessage[] }>(
      `${this.baseUrl}/dev/support/tickets/${ticketId}/messages`,
      this.options(),
    );
  }

  sendDevSupportMessage(ticketId: string, message: string): Observable<SupportMessage> {
    return this.http.post<SupportMessage>(
      `${this.baseUrl}/dev/support/tickets/${ticketId}/messages`,
      { message },
      this.options(),
    );
  }

  closeDevSupportTicket(ticketId: string): Observable<SupportTicket> {
    return this.http.post<SupportTicket>(
      `${this.baseUrl}/dev/support/tickets/${ticketId}/close`,
      {},
      this.options(),
    );
  }

  getDevFeedback(): Observable<{ feedback: FeedbackItem[] }> {
    return this.http.get<{ feedback: FeedbackItem[] }>(
      `${this.baseUrl}/dev/feedback`,
      this.options(),
    );
  }

  getDevRecipes(
    query = '',
    offset = 0,
  ): Observable<{ recipes: DevRecipe[]; nextOffset: number | null; total: number }> {
    return this.http.get<{ recipes: DevRecipe[]; nextOffset: number | null; total: number }>(
      `${this.baseUrl}/dev/recipes`,
      { ...this.options(), params: { query, offset } },
    );
  }

  getDevProducts(
    query = '',
    offset = 0,
  ): Observable<{ products: DevProduct[]; nextOffset: number | null; total: number }> {
    return this.http.get<{ products: DevProduct[]; nextOffset: number | null; total: number }>(
      `${this.baseUrl}/dev/products`,
      { ...this.options(), params: { query, offset } },
    );
  }

  saveDevRecipeTranslation(
    id: string,
    input: RecipeTranslationInput,
  ): Observable<{ recipe: DevRecipe }> {
    return this.http.patch<{ recipe: DevRecipe }>(
      `${this.baseUrl}/dev/recipes/${encodeURIComponent(id)}/translation`,
      input,
      this.options(),
    );
  }

  saveDevProductTranslation(id: string, name: string): Observable<{ product: DevProduct }> {
    return this.http.patch<{ product: DevProduct }>(
      `${this.baseUrl}/dev/products/${encodeURIComponent(id)}/translation`,
      { name },
      this.options(),
    );
  }

  closeDevFeedback(id: string): Observable<FeedbackItem> {
    return this.http.post<FeedbackItem>(
      `${this.baseUrl}/dev/feedback/${id}/close`,
      {},
      this.options(),
    );
  }

  getAuthProviders(): Observable<AuthProviders> {
    return this.http.get<AuthProviders>(`${this.baseUrl}/auth/providers`);
  }

  oauthUrl(provider: 'google' | 'apple'): string {
    return `${this.baseUrl}/auth/${provider}`;
  }

  startNativeOAuth(
    provider: 'google' | 'apple',
    challenge: string,
  ): Observable<NativeOAuthAttempt> {
    return this.http.post<NativeOAuthAttempt>(`${this.baseUrl}/auth/native/start`, {
      provider,
      challenge,
    });
  }

  pollNativeOAuth(id: string, verifier: string): Observable<NativeOAuthResult> {
    return this.http.post<NativeOAuthResult>(`${this.baseUrl}/auth/native/poll`, { id, verifier });
  }

  cancelNativeOAuth(id: string, verifier: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.baseUrl}/auth/native/cancel`, {
      id,
      verifier,
    });
  }

  setSessionToken(token: string): void {
    if (Capacitor.isNativePlatform()) {
      localStorage.setItem(this.tokenKey, token);
    }
  }

  clearSessionToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  getState(): Observable<AppState> {
    return this.http.get<AppState>(`${this.baseUrl}/state`, this.options());
  }

  getRecipeSuggestions(): Observable<{ recipes: RecipeSuggestion[]; ingredients: string[] }> {
    return this.http.get<{ recipes: RecipeSuggestion[]; ingredients: string[] }>(
      `${this.baseUrl}/recipes/suggestions`,
      this.options(),
    );
  }

  getRecipes(
    query = '',
    offset = 0,
    source: 'auto' | 'local' | 'remote' = 'auto',
  ): Observable<RecipeCatalogPage> {
    return this.http.get<RecipeCatalogPage>(`${this.baseUrl}/recipes/catalog`, {
      ...this.options(),
      params: { query, offset, source, collection: 'home' },
    });
  }

  getRecipeDetails(id: string): Observable<{ recipe: RecipeSuggestion | null }> {
    return this.http.get<{ recipe: RecipeSuggestion | null }>(
      `${this.baseUrl}/recipes/${encodeURIComponent(id)}`,
      this.options(),
    );
  }

  getDishes(): Observable<{ recipes: RecipeSuggestion[]; ingredients: string[] }> {
    return this.http.get<{ recipes: RecipeSuggestion[]; ingredients: string[] }>(
      `${this.baseUrl}/dishes`,
      this.options(),
    );
  }

  createDish(
    input: RecipeInput,
  ): Observable<{ recipes: RecipeSuggestion[]; ingredients: string[] }> {
    return this.http.post<{ recipes: RecipeSuggestion[]; ingredients: string[] }>(
      `${this.baseUrl}/dishes`,
      input,
      this.options(),
    );
  }

  updateRecipe(id: string, input: RecipeInput): Observable<{ recipes: RecipeSuggestion[] }> {
    return this.http.patch<{ recipes: RecipeSuggestion[] }>(
      `${this.baseUrl}/dishes/${encodeURIComponent(id)}`,
      input,
      this.options(),
    );
  }

  getRecipeMatches(): Observable<{ recipes: RecipeSuggestion[] }> {
    return this.http.get<{ recipes: RecipeSuggestion[] }>(
      `${this.baseUrl}/recipes/matches`,
      this.options(),
    );
  }

  getMealPlan(from?: string): Observable<{ entries: MealPlanEntry[] }> {
    return this.http.get<{ entries: MealPlanEntry[] }>(`${this.baseUrl}/meal-plan`, {
      ...this.options(),
      params: from ? { from } : {},
    });
  }

  addWeekToShopping(from: string): Observable<RecipeShoppingResult> {
    return this.http.post<RecipeShoppingResult>(
      `${this.baseUrl}/meal-plan/missing-to-shopping`,
      { from },
      this.options(),
    );
  }

  planMeal(input: {
    dishId: string;
    date: string;
    mealType: MealType;
    expectedDishId?: string | null;
  }): Observable<MealPlanEntry> {
    return this.http.post<MealPlanEntry>(`${this.baseUrl}/meal-plan`, input, this.options());
  }

  deletePlannedMeal(id: string, expectedDishId?: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/meal-plan/${encodeURIComponent(id)}`, {
      ...this.options(),
      params: expectedDishId ? { expectedDishId } : {},
    });
  }

  deleteDish(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/dishes/${id}`, this.options());
  }

  addRecipeIngredientsToShopping(id: string): Observable<RecipeShoppingResult> {
    return this.http.post<RecipeShoppingResult>(
      `${this.baseUrl}/recipes/${id}/missing-to-shopping`,
      {},
      this.options(),
    );
  }

  getHousehold(): Observable<Household> {
    return this.http.get<Household>(`${this.baseUrl}/household`, this.options());
  }

  leaveHousehold(): Observable<Household> {
    return this.http.post<Household>(`${this.baseUrl}/household/leave`, {}, this.options());
  }

  renameHousehold(name: string): Observable<Household> {
    return this.http.patch<Household>(`${this.baseUrl}/household`, { name }, this.options());
  }

  addHouseholdMember(email: string): Observable<{ invitationId: string; status: string }> {
    return this.http.post<{ invitationId: string; status: string }>(
      `${this.baseUrl}/household/members`,
      { email },
      this.options(),
    );
  }

  getNotifications(): Observable<{ notifications: AppNotification[]; unreadCount: number }> {
    return this.http.get<{ notifications: AppNotification[]; unreadCount: number }>(
      `${this.baseUrl}/notifications`,
      this.options(),
    );
  }

  markNotification(id: string, read: boolean): Observable<AppNotification> {
    return this.http.patch<AppNotification>(
      `${this.baseUrl}/notifications/${id}`,
      { read },
      this.options(),
    );
  }

  getNotificationPreferences(): Observable<NotificationPreferences> {
    return this.http.get<NotificationPreferences>(
      `${this.baseUrl}/notification-preferences`,
      this.options(),
    );
  }

  updateNotificationPreferences(
    preferences: NotificationPreferences,
  ): Observable<NotificationPreferences> {
    return this.http.patch<NotificationPreferences>(
      `${this.baseUrl}/notification-preferences`,
      preferences,
      this.options(),
    );
  }

  getPushConfig(): Observable<{ configured: boolean; publicKey: string }> {
    return this.http.get<{ configured: boolean; publicKey: string }>(
      `${this.baseUrl}/push/config`,
      this.options(),
    );
  }

  savePushSubscription(subscription: PushSubscriptionJSON): Observable<{ subscribed: true }> {
    return this.http.post<{ subscribed: true }>(
      `${this.baseUrl}/push/subscriptions`,
      subscription,
      this.options(),
    );
  }

  deletePushSubscription(endpoint: string): Observable<{ subscribed: false }> {
    return this.http.delete<{ subscribed: false }>(`${this.baseUrl}/push/subscriptions`, {
      ...this.options(),
      body: { endpoint },
    });
  }

  respondToInvitation(id: string, action: 'accept' | 'decline'): Observable<Household> {
    return this.http.post<Household>(
      `${this.baseUrl}/household/invitations/${id}/${action}${action === 'accept' ? '?transferMenu=1' : ''}`,
      {},
      this.options(),
    );
  }

  createFridgeItem(input: FridgeInput): Observable<FridgeItem> {
    return this.http.post<FridgeItem>(`${this.baseUrl}/fridge`, input, this.options());
  }

  updateFridgeItem(id: string, input: Partial<FridgeInput>): Observable<FridgeItem> {
    return this.http.patch<FridgeItem>(`${this.baseUrl}/fridge/${id}`, input, this.options());
  }

  deleteFridgeItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/fridge/${id}`, this.options());
  }

  consumeFridgeItem(
    id: string,
    quantity: number,
  ): Observable<{ removed: boolean; item: FridgeItem | null }> {
    return this.http.post<{ removed: boolean; item: FridgeItem | null }>(
      `${this.baseUrl}/fridge/${id}/consume`,
      { quantity },
      this.options(),
    );
  }

  moveFridgeToShopping(id: string): Observable<ShoppingItem> {
    return this.http.post<ShoppingItem>(
      `${this.baseUrl}/fridge/${id}/move-to-shopping`,
      {},
      this.options(),
    );
  }

  createShoppingItem(input: ShoppingInput): Observable<ShoppingItem> {
    return this.http.post<ShoppingItem>(`${this.baseUrl}/shopping`, input, this.options());
  }

  updateShoppingItem(
    id: string,
    input: Partial<Pick<ShoppingItem, 'name' | 'quantity' | 'unit' | 'category' | 'checked'>>,
  ): Observable<ShoppingItem> {
    return this.http.patch<ShoppingItem>(`${this.baseUrl}/shopping/${id}`, input, this.options());
  }

  deleteShoppingItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/shopping/${id}`, this.options());
  }

  moveShoppingToFridge(
    id: string,
    input: {
      quantity?: number;
      unit?: Unit;
      expiresAt: string | null;
      reminderDays?: number;
      category?: ItemCategory;
    },
  ): Observable<FridgeItem> {
    return this.http.post<FridgeItem>(
      `${this.baseUrl}/shopping/${id}/move-to-fridge`,
      input,
      this.options(),
    );
  }

  clearCompletedShoppingItems(): Observable<{ deleted: number }> {
    return this.http.delete<{ deleted: number }>(
      `${this.baseUrl}/shopping/completed`,
      this.options(),
    );
  }

  private options(): { headers: HttpHeaders; withCredentials: boolean } {
    const token = Capacitor.isNativePlatform() ? localStorage.getItem(this.tokenKey) : null;
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
      withCredentials: true,
    };
  }
}
