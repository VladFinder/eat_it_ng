import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homeRecipes } from './home-recipes.mjs';
import { PrismaClient } from '@prisma/client';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultDatabasePath = resolve(projectRoot, 'data', 'eat-it.db');

if (!process.env.DATABASE_URL) {
  mkdirSync(dirname(defaultDatabasePath), { recursive: true });
  process.env.DATABASE_URL = 'file:../data/eat-it.db';
}

export const prisma = new PrismaClient();

async function columnsFor(prismaClient, tableName) {
  try {
    return await prismaClient.$queryRawUnsafe(`PRAGMA table_info("${tableName}")`);
  } catch {
    return [];
  }
}

async function ensureColumn(prismaClient, tableName, columnName, definition) {
  const columns = await columnsFor(prismaClient, tableName);
  if (columns.length === 0 || columns.some((column) => column.name === columnName)) {
    return;
  }

  await prismaClient.$executeRawUnsafe(
    `ALTER TABLE "${tableName}" ADD COLUMN "${columnName}" ${definition}`,
  );
}

async function ensureTable(prismaClient, tableName, sql) {
  const rows = await prismaClient.$queryRawUnsafe(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name = '${tableName}'`,
  );
  if (rows.length > 0) {
    return;
  }
  await prismaClient.$executeRawUnsafe(sql);
}

function normalizeProductName(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, ' ');
}

function nowIso() {
  return new Date().toISOString();
}

async function upsertProduct(prismaClient, product) {
  const normalizedName = normalizeProductName(product.name);
  await prismaClient.$executeRawUnsafe(
    `INSERT INTO "Product" ("id", "name", "normalizedName", "aliases", "updatedAt")
     VALUES ('catalog-product-${normalizedName.replace(/[^a-zа-я0-9]+/giu, '-')}', ?, ?, ?, ?)
     ON CONFLICT("normalizedName") DO UPDATE SET
       "name" = excluded."name",
       "aliases" = excluded."aliases",
       "updatedAt" = excluded."updatedAt"
     WHERE "Product"."translationStatus" != 'manual'`,
    product.name,
    normalizedName,
    JSON.stringify((product.aliases ?? []).map(normalizeProductName)),
    nowIso(),
  );
  const rows = await prismaClient.$queryRawUnsafe(
    `SELECT "id" FROM "Product" WHERE "normalizedName" = ? LIMIT 1`,
    normalizedName,
  );
  return rows[0].id;
}

// Insert only missing entries. Keep edits, product aliases and existing meal plan references.
export async function seedHomeRecipes(prismaClient) {
  const existing = await prismaClient.dish.findMany({
    where: { id: { in: homeRecipes.map((dish) => dish.id) } },
    select: { id: true },
  });
  const known = new Set(existing.map((dish) => dish.id));
  const missing = homeRecipes.filter((dish) => !known.has(dish.id));
  if (!missing.length) return;
  await prismaClient.$transaction(
    missing.map(({ ingredients, ...dish }) =>
      prismaClient.dish.create({
        data: {
          ...dish,
          source: 'catalog',
          ingredients: {
            create: ingredients.map(({ name, quantity, unit }) => {
              const normalizedName = normalizeProductName(name);
              return {
                quantity,
                unit,
                product: {
                  connectOrCreate: {
                    where: { normalizedName },
                    create: { name, normalizedName, aliases: '[]' },
                  },
                },
              };
            }),
          },
        },
      }),
    ),
  );
}

async function seedLocalRecipeCatalog(prismaClient) {
  const dishes = [
    {
      id: 'catalog-dish-omelet-cheese',
      mealTypes: '["breakfast"]',
      title: 'Омлет с сыром',
      subtitle: '15 минут',
      description: 'Быстрый завтрак из базовых продуктов.',
      imageUrl: null,
      instructions: JSON.stringify([
        'Взбейте яйца с молоком и щепоткой соли.',
        'Вылейте смесь на разогретую сковороду.',
        'Добавьте сыр и доведите омлет до готовности под крышкой.',
      ]),
      ingredients: [
        { name: 'Яйца', aliases: ['яйцо'], quantity: 2, unit: 'шт.' },
        { name: 'Молоко', quantity: 50, unit: 'мл' },
        { name: 'Сыр', quantity: 40, unit: 'г' },
      ],
    },
    {
      id: 'catalog-dish-chicken-rice',
      mealTypes: '["lunch","dinner"]',
      title: 'Рис с курицей',
      subtitle: '40 минут',
      description: 'Сытный ужин, который легко собрать из запасов и пары покупок.',
      imageUrl: null,
      instructions: JSON.stringify([
        'Отварите рис до полуготовности.',
        'Обжарьте курицу с луком и морковью.',
        'Смешайте с рисом и доведите под крышкой.',
      ]),
      ingredients: [
        { name: 'Куриное филе', aliases: ['курица'], quantity: 300, unit: 'г' },
        { name: 'Рис', quantity: 200, unit: 'г' },
        { name: 'Лук', quantity: 1, unit: 'шт.' },
        { name: 'Морковь', quantity: 1, unit: 'шт.' },
      ],
    },
    {
      id: 'catalog-dish-vegetable-pasta',
      mealTypes: '["lunch","dinner"]',
      title: 'Паста с овощами',
      subtitle: '25 минут',
      description: 'Простой ужин, где овощи можно заменить тем, что уже есть дома.',
      imageUrl: null,
      instructions: JSON.stringify([
        'Отварите пасту до состояния аль денте.',
        'Обжарьте овощи на сковороде.',
        'Смешайте пасту с овощами и добавьте сыр по желанию.',
      ]),
      ingredients: [
        { name: 'Макароны', aliases: ['паста', 'спагетти'], quantity: 200, unit: 'г' },
        { name: 'Помидоры', aliases: ['томат', 'томаты'], quantity: 2, unit: 'шт.' },
        { name: 'Перец', aliases: ['болгарский перец'], quantity: 1, unit: 'шт.' },
        { name: 'Сыр', quantity: 30, unit: 'г', required: false },
      ],
    },
    {
      id: 'catalog-dish-cottage-cheese-pancakes',
      mealTypes: '["breakfast","dessert"]',
      title: 'Сырники',
      subtitle: '25 минут',
      description: 'Завтрак или быстрый десерт из творога.',
      imageUrl: null,
      instructions: JSON.stringify([
        'Смешайте творог, яйцо, муку и сахар.',
        'Сформируйте небольшие сырники.',
        'Обжарьте с двух сторон до румяной корочки.',
      ]),
      ingredients: [
        { name: 'Творог', quantity: 300, unit: 'г' },
        { name: 'Яйца', aliases: ['яйцо'], quantity: 1, unit: 'шт.' },
        { name: 'Мука', quantity: 3, unit: 'ст. л.' },
        { name: 'Сахар', quantity: 1, unit: 'ст. л.', required: false },
      ],
    },
  ];

  for (const dish of dishes) {
    await prismaClient.$executeRawUnsafe(
      `INSERT INTO "Dish" ("id", "title", "subtitle", "description", "instructions", "imageUrl", "mealTypes", "source", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, 'catalog', ?)
       ON CONFLICT("id") DO UPDATE SET
         "title" = excluded."title",
         "subtitle" = excluded."subtitle",
         "description" = excluded."description",
         "instructions" = excluded."instructions",
         "imageUrl" = excluded."imageUrl",
         "mealTypes" = CASE WHEN "Dish"."mealTypes" = '[]' THEN excluded."mealTypes" ELSE "Dish"."mealTypes" END,
         "source" = excluded."source",
         "updatedAt" = excluded."updatedAt"
       WHERE "Dish"."translationStatus" != 'manual'`,
      dish.id,
      dish.title,
      dish.subtitle,
      dish.description,
      dish.instructions,
      dish.imageUrl,
      dish.mealTypes,
      nowIso(),
    );
    for (const ingredient of dish.ingredients) {
      const productId = await upsertProduct(prismaClient, ingredient);
      await prismaClient.$executeRawUnsafe(
        `INSERT INTO "DishIngredient" ("id", "dishId", "productId", "quantity", "unit", "required")
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT("dishId", "productId") DO UPDATE SET
           "quantity" = excluded."quantity",
           "unit" = excluded."unit",
           "required" = excluded."required"`,
        `${dish.id}-${productId}`,
        dish.id,
        productId,
        ingredient.quantity ?? null,
        ingredient.unit ?? null,
        ingredient.required ?? true,
      );
    }
  }
}

export async function ensureDatabaseSchema(prismaClient = prisma) {
  await ensureTable(prismaClient, 'HouseholdBarcodeProduct', `CREATE TABLE "HouseholdBarcodeProduct" (
    "id" TEXT NOT NULL PRIMARY KEY, "householdId" TEXT NOT NULL, "barcode" TEXT NOT NULL,
    "name" TEXT NOT NULL, "category" TEXT NOT NULL DEFAULT 'products', "unit" TEXT NOT NULL DEFAULT 'шт.',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL,
    FOREIGN KEY ("householdId") REFERENCES "Household" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`);
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "HouseholdBarcodeProduct_householdId_barcode_key" ON "HouseholdBarcodeProduct"("householdId", "barcode")',
  );
  await ensureColumn(prismaClient, 'Household', 'plan', "TEXT NOT NULL DEFAULT 'free'");
  await ensureColumn(
    prismaClient,
    'Household',
    'subscriptionStatus',
    "TEXT NOT NULL DEFAULT 'inactive'",
  );
  await ensureColumn(
    prismaClient,
    'Household',
    'subscriptionProvider',
    "TEXT NOT NULL DEFAULT 'none'",
  );
  await ensureColumn(prismaClient, 'Household', 'subscriptionPeriodEnd', 'DATETIME');
  await ensureColumn(prismaClient, 'User', 'notifyExpiry', 'BOOLEAN NOT NULL DEFAULT true');
  await ensureColumn(prismaClient, 'User', 'notifyShopping', 'BOOLEAN NOT NULL DEFAULT true');
  await ensureColumn(prismaClient, 'User', 'quietHoursStart', 'TEXT');
  await ensureColumn(prismaClient, 'User', 'quietHoursEnd', 'TEXT');
  await ensureColumn(prismaClient, 'User', 'timezone', "TEXT NOT NULL DEFAULT 'Europe/Moscow'");
  await ensureColumn(prismaClient, 'FridgeItem', 'reminderDays', 'INTEGER NOT NULL DEFAULT 1');
  await ensureColumn(prismaClient, 'FridgeItem', 'category', "TEXT NOT NULL DEFAULT 'products'");
  await ensureColumn(prismaClient, 'ShoppingItem', 'category', "TEXT NOT NULL DEFAULT 'products'");
  await ensureTable(
    prismaClient,
    'HouseholdInvitation',
    `CREATE TABLE "HouseholdInvitation" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "householdId" TEXT NOT NULL,
      "inviterId" TEXT NOT NULL,
      "inviteeId" TEXT NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'pending',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL,
      FOREIGN KEY ("householdId") REFERENCES "Household" ("id") ON DELETE CASCADE,
      FOREIGN KEY ("inviterId") REFERENCES "User" ("id") ON DELETE CASCADE,
      FOREIGN KEY ("inviteeId") REFERENCES "User" ("id") ON DELETE CASCADE
    )`,
  );
  await ensureTable(
    prismaClient,
    'Notification',
    `CREATE TABLE "Notification" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "type" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "body" TEXT NOT NULL,
      "readAt" DATETIME,
      "data" TEXT,
      "dedupeKey" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE
    )`,
  );
  await ensureTable(
    prismaClient,
    'PushSubscription',
    `CREATE TABLE "PushSubscription" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "endpoint" TEXT NOT NULL,
      "p256dh" TEXT NOT NULL,
      "auth" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL,
      FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE
    )`,
  );
  await ensureTable(
    prismaClient,
    'TranslationCache',
    `CREATE TABLE "TranslationCache" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sourceLanguage" TEXT NOT NULL,
      "targetLanguage" TEXT NOT NULL,
      "sourceText" TEXT NOT NULL,
      "translatedText" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
  );
  await ensureTable(
    prismaClient,
    'Product',
    `CREATE TABLE "Product" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "name" TEXT NOT NULL,
      "normalizedName" TEXT NOT NULL,
      "aliases" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
  );
  await ensureTable(
    prismaClient,
    'Dish',
    `CREATE TABLE "Dish" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "householdId" TEXT,
      "externalId" TEXT,
      "title" TEXT NOT NULL,
      "subtitle" TEXT,
      "description" TEXT,
      "instructions" TEXT,
      "imageUrl" TEXT,
      "source" TEXT NOT NULL DEFAULT 'catalog',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
  );
  await ensureTable(
    prismaClient,
    'DishIngredient',
    `CREATE TABLE "DishIngredient" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "dishId" TEXT NOT NULL,
      "productId" TEXT NOT NULL,
      "quantity" REAL,
      "unit" TEXT,
      "required" BOOLEAN NOT NULL DEFAULT true,
      FOREIGN KEY ("dishId") REFERENCES "Dish" ("id") ON DELETE CASCADE,
      FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE
    )`,
  );
  await ensureTable(
    prismaClient,
    'MealPlanEntry',
    `CREATE TABLE "MealPlanEntry" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "householdId" TEXT NOT NULL,
      "dishId" TEXT NOT NULL,
      "date" DATETIME NOT NULL,
      "mealType" TEXT NOT NULL DEFAULT 'dinner',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL,
      FOREIGN KEY ("householdId") REFERENCES "Household" ("id") ON DELETE CASCADE,
      FOREIGN KEY ("dishId") REFERENCES "Dish" ("id") ON DELETE CASCADE
    )`,
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "HouseholdInvitation_householdId_inviteeId_status_key" ON "HouseholdInvitation"("householdId", "inviteeId", "status")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "HouseholdInvitation_inviteeId_status_idx" ON "HouseholdInvitation"("inviteeId", "status")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "HouseholdInvitation_householdId_idx" ON "HouseholdInvitation"("householdId")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "Notification_userId_dedupeKey_key" ON "Notification"("userId", "dedupeKey")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "Notification_userId_readAt_createdAt_idx" ON "Notification"("userId", "readAt", "createdAt")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "PushSubscription_endpoint_key" ON "PushSubscription"("endpoint")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "PushSubscription_userId_idx" ON "PushSubscription"("userId")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "TranslationCache_sourceLanguage_targetLanguage_sourceText_key" ON "TranslationCache"("sourceLanguage", "targetLanguage", "sourceText")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "TranslationCache_targetLanguage_updatedAt_idx" ON "TranslationCache"("targetLanguage", "updatedAt")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "Product_normalizedName_key" ON "Product"("normalizedName")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "Dish_source_title_idx" ON "Dish"("source", "title")',
  );
  await ensureColumn(prismaClient, 'Dish', 'householdId', 'TEXT');
  await ensureColumn(prismaClient, 'Dish', 'externalId', 'TEXT');
  await ensureColumn(prismaClient, 'Dish', 'imageUrl', 'TEXT');
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "Dish_householdId_updatedAt_idx" ON "Dish"("householdId", "updatedAt")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "Dish_source_externalId_key" ON "Dish"("source", "externalId")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "DishIngredient_dishId_productId_key" ON "DishIngredient"("dishId", "productId")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "DishIngredient_productId_idx" ON "DishIngredient"("productId")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "MealPlanEntry_householdId_date_mealType_key" ON "MealPlanEntry"("householdId", "date", "mealType")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "MealPlanEntry_householdId_date_idx" ON "MealPlanEntry"("householdId", "date")',
  );
  await prismaClient.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "MealPlanEntry_dishId_idx" ON "MealPlanEntry"("dishId")',
  );
  for (const column of ['originalTitle', 'originalDescription', 'originalInstructions']) {
    await ensureColumn(prismaClient, 'Dish', column, 'TEXT');
  }
  await ensureColumn(prismaClient, 'Dish', 'translationStatus', "TEXT NOT NULL DEFAULT 'original'");
  await ensureColumn(prismaClient, 'Dish', 'detailsFetched', 'BOOLEAN NOT NULL DEFAULT false');
  await ensureColumn(prismaClient, 'Dish', 'mealTypes', "TEXT NOT NULL DEFAULT '[]'");
  await ensureColumn(prismaClient, 'Product', 'originalName', 'TEXT');
  await ensureColumn(
    prismaClient,
    'Product',
    'translationStatus',
    "TEXT NOT NULL DEFAULT 'original'",
  );
  await ensureTable(
    prismaClient,
    'ProviderRecipePage',
    `CREATE TABLE "ProviderRecipePage" (
    "id" TEXT NOT NULL PRIMARY KEY, "recipeIds" TEXT NOT NULL, "nextOffset" INTEGER,
    "limited" BOOLEAN NOT NULL DEFAULT false, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  );
  await seedLocalRecipeCatalog(prismaClient);
  await seedHomeRecipes(prismaClient);
}
