# Graph Report - eat_it_ng  (2026-11-29)

## Corpus Check
- 116 files · ~76,196 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 39 file(s) not represented in the graph (top: .xml 8, (none) 7, .scss 3)

## Summary
- 1068 nodes · 2000 edges · 115 communities (46 shown, 69 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b134a8bd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- API Validation Layer
- Angular Application Logic
- Angular Workspace Configuration
- Server API Core
- Frontend API Models
- Package Dependencies
- Recipe Domain Types
- package.json
- Dish Matching Logic
- Project Scripts
- Capacitor Build Tooling
- Main Application Interface
- Recipe Catalog Integration
- live-update.service.ts
- OAuth Authentication
- Recipe Catalog State
- ref_node_fs
- check-android-native-pages.py
- Android Instrumentation Tests
- native-oauth.service.ts
- Repository Guidelines
- .runMutation
- .acceptAuthentication
- createAndSendNotification
- db.mjs
- CI Build Pipeline
- Android Signing Secrets
- Angular Bootstrap
- NativeOAuthService
- auth.mjs
- Homie: материалы для founder-board
- barcode-scanner.service.ts
- app.test.mjs
- native-oauth.mjs
- ota.mjs
- CI Cache Configuration
- serve-swipe-fixture.mjs
- CI Workflow Steps
- Signed Android Bundle
- Production Deployment Workflow
- Dependency Overrides
- api.service.ts
- CI Branch Triggers
- Вход через Google в установленном Android-приложении
- barcodes.mjs
- Android Splash Composition
- SceneDelegate
- Android Main Activity
- Play Store Compliance
- Production Migration Docs
- Domain and OTA Migration
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Splash Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Android Launcher Assets
- Product Roadmap
- Swipe Regression Analysis
- Homie Apple Icon
- Homie Web Icon
- Homie Brand Logo
- Play Feature Artwork
- Play Store Icon
- Play Store Icon Variant
- Product Inventory Screenshot
- Shopping List Screenshot
- Web Application Shell
- Добавление товаров по штрихкоду
- index.mjs
- AppNotification
- Q: Изучи приложение и скажи какие мощности сервера нужны для его запуска
- ref_node_fs
- @capacitor/cli
- Package.swift
- README.md
- @angular/material@^21.2.14
- @ngrx/store@^21.1.0
- @ngrx/effects@^21.1.0
- @zxing/browser

## God Nodes (most connected - your core abstractions)
1. `App` - 194 edges
2. `ApiService` - 76 edges
3. `createApiServer()` - 70 edges
4. `scripts` - 22 edges
5. `@angular/core` - 18 edges
6. `BarcodeAddComponent` - 16 edges
7. `FridgeItem` - 15 edges
8. `NativeOAuthService` - 15 edges
9. `AuthResponse` - 14 edges
10. `ShoppingItem` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Google Play release` --publishes_url_for--> `Public account deletion page`  [EXTRACTED]
  docs/PLAY_RELEASE.md → public/delete-account.html
- `Google Play release` --publishes_url_for--> `Homie privacy policy`  [EXTRACTED]
  docs/PLAY_RELEASE.md → public/privacy.html
- `Production deployment` --references--> `Production VPS migration`  [EXTRACTED]
  README.md → docs/SERVER_MIGRATION.md
- `sendPushNotification()` --calls--> `isTrustedPushEndpoint()`  [EXTRACTED]
  server/app.mjs → server/validation.mjs
- `createApiServer()` --calls--> `authenticate()`  [EXTRACTED]
  server/app.mjs → server/auth.mjs

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Основные разделы нижней навигации** — src_app_app_bottom_navigation, src_app_app_inventory_management, src_app_app_shopping_list, src_app_app_random_recipe_picker, src_app_app_recipe_catalog, src_app_app_profile_hub [EXTRACTED 1.00]
- **Совместная работа участников дома** — src_app_app_household_group, src_app_app_notification_center, src_app_app_inventory_management, src_app_app_shopping_list, src_app_app_recipe_catalog [INFERRED 0.85]
- **Основной цикл управления домашним питанием** — src_app_app_inventory_management, src_app_app_shopping_list, src_app_app_recipe_catalog, src_app_app_recipe_detail, src_app_app_meal_planner [INFERRED 0.95]

## Communities (115 total, 69 thin omitted)

### Community 0 - "API Validation Layer"
Cohesion: 0.05
Nodes (57): zod, applyCapacitorCors(), CAPACITOR_ORIGINS, catalogPageRequests, catalogTranslationWork, dayKey(), emptyDailyBuckets(), ENGLISH_INGREDIENT_ALIASES (+49 more)

### Community 2 - "Angular Workspace Configuration"
Cohesion: 0.05
Nodes (42): build, serve, test, builder, configurations, defaultConfiguration, options, cli (+34 more)

### Community 3 - "Server API Core"
Cohesion: 0.07
Nodes (40): adminEmails(), appLocation(), authResponse(), createApiServer(), createHouseholdForUser(), dailyCounts(), DEFAULT_ADMIN_EMAILS, findFridgeItem() (+32 more)

### Community 4 - "Frontend API Models"
Cohesion: 0.07
Nodes (6): ApiService, FeedbackItem, Household, RecipeSuggestion, SupportMessage, SupportTicket

### Community 5 - "Package Dependencies"
Cohesion: 0.10
Nodes (20): dependencies, @angular/cdk@^21.2.14, @angular/common@^21.2.25, @angular/compiler@^21.2.25, @angular/core@^21.2.25, @angular/forms@^21.2.25, @capacitor/android@^7.6.0, @capacitor/core@^7.6.0 (+12 more)

### Community 6 - "Recipe Domain Types"
Cohesion: 0.05
Nodes (34): vitest, AuthMode, DevSection, DishIdea, FridgeSort, FridgeStatusFilter, ONBOARDING_STEPS, OnboardingStep (+26 more)

### Community 7 - "package.json"
Cohesion: 0.13
Nodes (14): @ngrx/store-devtools@^21.1.0, @prisma/client@^6.19.3, tslib@^2.3.0, web-push@^3.6.7, @zxing/library@0.21.3, name, packageManager, private (+6 more)

### Community 9 - "Dish Matching Logic"
Cohesion: 0.19
Nodes (21): addMissingDishIngredientsToShopping(), canonicalIngredientName(), ensureCatalogLocalized(), formatIngredient(), fridgeItemIsExpiring(), importRecipeSuggestions(), ingredientEnding(), matchedDishSuggestions() (+13 more)

### Community 11 - "Project Scripts"
Cohesion: 0.09
Nodes (22): scripts, admin:grant, android:aab, android:apk, android:sync, build, db:generate, db:migrate (+14 more)

### Community 12 - "Capacitor Build Tooling"
Cohesion: 0.12
Nodes (16): devDependencies, @angular/build@^21.2.24, @angular/cli@^21.2.24, @angular/compiler-cli@^21.2.25, jsdom@^28.0.0, prettier@^3.8.1, prisma@^6.19.3, typescript@~5.9.2 (+8 more)

### Community 13 - "Main Application Interface"
Cohesion: 0.19
Nodes (19): Удаление аккаунта, Аутентификация и регистрация, Главная нижняя навигация, Административный Dev center, Обратная связь об идеях и ошибках, Подписка Homie Plus, Общий дом и участники, Управление домашними запасами (+11 more)

### Community 14 - "Recipe Catalog Integration"
Cohesion: 0.22
Nodes (17): catalogPageKey(), fetchCatalogPage(), fetchPopularRecipeSuggestions(), fetchRecipeInformationBulk(), fetchRecipeSuggestions(), loadCatalogPage(), plainText(), recipeSteps() (+9 more)

### Community 15 - "live-update.service.ts"
Cohesion: 0.11
Nodes (14): @capgo/capacitor-updater@7.51.23, @capgo/capacitor-updater, manifest, pair, subtle, trust, UpdateManifest, verifyUpdateManifest() (+6 more)

### Community 16 - "OAuth Authentication"
Cohesion: 0.21
Nodes (14): appleAuthorization(), appleClientSecret(), appleKeys, baseUrl(), challenge(), clearOauthCookie(), cookieValue(), exchangeAppleCode() (+6 more)

### Community 19 - "ref_node_fs"
Cohesion: 0.25
Nodes (5): result, databasePath, prismaCli, projectRoot, result

### Community 22 - "native-oauth.service.ts"
Cohesion: 0.22
Nodes (8): @capacitor/core, AuthResponse, ActiveSignIn, encode(), NATIVE_OAUTH_CRYPTO, NATIVE_OAUTH_NAVIGATE, PendingSignIn, response

### Community 23 - "Repository Guidelines"
Cohesion: 0.22
Nodes (8): Build, Test, and Development Commands, Coding Style & Naming Conventions, Commit & Pull Request Guidelines, graphify, Project Structure & Module Organization, Repository Guidelines, Security & Configuration, Testing Guidelines

### Community 26 - "createAndSendNotification"
Cohesion: 0.29
Nodes (7): createAndSendNotification(), createNotification(), ensureExpiryNotifications(), isQuietHours(), notifyHouseholdShoppingChange(), pushConfiguration(), sendPushNotification()

### Community 27 - "db.mjs"
Cohesion: 0.27
Nodes (11): columnsFor(), defaultDatabasePath, ensureColumn(), ensureDatabaseSchema(), ensureTable(), normalizeProductName(), nowIso(), prisma (+3 more)

### Community 28 - "CI Build Pipeline"
Cohesion: 0.22
Nodes (8): runs-on, jobs, build-and-test, signed-android-bundle, name, if, needs, runs-on

### Community 29 - "Android Signing Secrets"
Cohesion: 0.22
Nodes (9): ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, DEPLOY_HOST, DEPLOY_PORT, DEPLOY_SSH_KEY, DEPLOY_USER (+1 more)

### Community 30 - "Angular Bootstrap"
Cohesion: 0.31
Nodes (6): @angular/platform-browser@^21.2.25, @angular/router@^21.2.25, @angular/platform-browser, @angular/router, appConfig, routes

### Community 32 - "auth.mjs"
Cohesion: 0.27
Nodes (9): recipeAccount(), authenticate(), clearSessionCookie(), createSession(), hashPassword(), hashToken(), readSessionToken(), scrypt (+1 more)

### Community 33 - "Homie: материалы для founder-board"
Cohesion: 0.05
Nodes (32): 1. Пользователь будет обслуживать приложение больше, чем приложение помогает ему, 2. Бесплатная польза ещё не объясняет покупку Plus, 3. Сочетание функций легко спутать с доказанным отличием, Homie: материалы для founder-board, Запрос и границы, Описание идеи, Проверенные внешние альтернативы, Проверенные факты реализации (+24 more)

### Community 34 - "barcode-scanner.service.ts"
Cohesion: 0.09
Nodes (10): @capacitor-mlkit/barcode-scanning@7.5.0, @capacitor-mlkit/barcode-scanning, BarcodeAddComponent, normalizeBarcode(), BARCODE_CAMERA, BARCODE_DECODER, BarcodeScannerService, ScanControls (+2 more)

### Community 35 - "app.test.mjs"
Cohesion: 0.19
Nodes (8): barcodeLookups, databasePath, nativeGoogleAttempt(), pollNative(), projectRoot, request(), restoreEnv(), withNativeGoogleEnvironment()

### Community 36 - "native-oauth.mjs"
Cohesion: 0.40
Nodes (4): createNativeOAuthStore(), digest(), matches(), nativeOAuthPage()

### Community 37 - "ota.mjs"
Cohesion: 0.29
Nodes (6): main(), nativeFingerprint(), root, run(), signManifest(), trustPath

### Community 38 - "CI Cache Configuration"
Cohesion: 0.25
Nodes (8): with, cache, distribution, if-no-files-found, java-version, name, node-version, path

### Community 40 - "serve-swipe-fixture.mjs"
Cohesion: 0.22
Nodes (7): api, failNextMove, fridgeItems, mime, root, server, user

### Community 41 - "CI Workflow Steps"
Cohesion: 0.43
Nodes (7): steps, steps, steps, name, run, uses, working-directory

### Community 42 - "Signed Android Bundle"
Cohesion: 0.29
Nodes (7): default, description, required, type, build_signed_aab, workflow_dispatch, inputs

### Community 43 - "Production Deployment Workflow"
Cohesion: 0.29
Nodes (7): cancel-in-progress, group, concurrency, if, needs, runs-on, deploy-production

### Community 44 - "Dependency Overrides"
Cohesion: 0.33
Nodes (6): piscina, overrides, @angular/build, effect, @prisma/config, deepmerge-ts

### Community 45 - "api.service.ts"
Cohesion: 0.11
Nodes (24): @angular/common, @angular/core, rxjs, AppState, AuthProviders, AuthUser, BarcodeLookupResult, BarcodeProduct (+16 more)

### Community 46 - "CI Branch Triggers"
Cohesion: 0.40
Nodes (5): on, pull_request, push, branches, branches

### Community 47 - "Вход через Google в установленном Android-приложении"
Cohesion: 0.33
Nodes (5): Безопасность и ограничения, Вход через Google в установленном Android-приложении, Поведение, Проверка на устройстве, Публикация

### Community 48 - "barcodes.mjs"
Cohesion: 0.23
Nodes (6): createBarcodeLookup(), lookup(), normalizeBarcode(), rememberHouseholdBarcode(), text(), unavailable()

### Community 50 - "Android Splash Composition"
Cohesion: 0.67
Nodes (4): Android landscape HDPI resource, Blue geometric logo, Landscape Android splash screen, White background

### Community 52 - "SceneDelegate"
Cohesion: 0.29
Nodes (3): AppDelegate, SceneDelegate, UIKit

### Community 55 - "Play Store Compliance"
Cohesion: 0.67
Nodes (3): Google Play release, Public account deletion page, Homie privacy policy

### Community 56 - "Production Migration Docs"
Cohesion: 0.67
Nodes (3): Production VPS migration, Homie application, Production deployment

### Community 102 - "Добавление товаров по штрихкоду"
Cohesion: 0.40
Nodes (4): Данные и API, Добавление товаров по штрихкоду, Проверка на сайте и устройстве, Сканирование

### Community 103 - "index.mjs"
Cohesion: 0.29
Nodes (5): dispatchExpiryNotifications(), expiryNotificationTimer, port, runExpiryNotificationCheck(), server

### Community 105 - "Q: Изучи приложение и скажи какие мощности сервера нужны для его запуска"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Изучи приложение и скажи какие мощности сервера нужны для его запуска, Source Nodes

### Community 107 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^7.6.0, @capacitor/cli

## Knowledge Gaps
- **47 isolated node(s):** `UIKit`, `PackageDescription`, `Homie web application shell`, `Public account deletion page`, `Production VPS migration` (+42 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 356 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **69 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `Angular Application Logic` to `Recipe Domain Types`, `.compareFridgeItems`, `UI Mutation Workflows`, `AppNotification`, `.runMutation`, `api.service.ts`, `Recipe Picker Session`, `Recipe Catalog State`, `.enablePushNotifications`, `.cancelSwipe`, `.runMutation`, `.acceptAuthentication`, `Angular Bootstrap`, `app.spec.ts`?**
  _High betweenness centrality (0.202) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `createApiServer()` (e.g. with `serializeDevUser()` and `serializeFridgeItem()`) actually correct?**
  _`createApiServer()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **What connects `UIKit`, `PackageDescription`, `Homie web application shell` to the rest of the system?**
  _47 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API Validation Layer` be split into smaller, more focused modules?**
  _Cohesion score 0.05254237288135593 - nodes in this community are weakly interconnected._
- **Why does `ApiService` connect `Frontend API Models` to `Recipe Domain Types`, `AppNotification`, `api.service.ts`, `native-oauth.service.ts`, `app.spec.ts`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `Angular Application Logic` be split into smaller, more focused modules?**
  _Cohesion score 0.04612159329140461 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `API Validation Layer` to `Package Dependencies`, `package.json`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._