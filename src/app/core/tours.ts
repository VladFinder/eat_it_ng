export type TabId = 'fridge' | 'shopping' | 'pick' | 'recipes' | 'profile';
export type Lesson = TabId | 'intro' | 'dinner';

export interface TourStep {
  tab: TabId;
  target: string;
  title: string;
  text: string;
  // An action that opens a form hands control back to the user.
  action?: 'exit' | 'wait';
}

export const lessons: { id: Lesson; title: string }[] = [
  { id: 'intro', title: 'Знакомство с Homie' },
  { id: 'dinner', title: 'Ужин за минуту' },
  { id: 'fridge', title: 'Запасы и сроки годности' },
  { id: 'shopping', title: 'От покупки до холодильника' },
  { id: 'pick', title: 'Как подобрать блюдо' },
  { id: 'recipes', title: 'Рецепты и недельное меню' },
  { id: 'profile', title: 'Общий дом и уведомления' },
];

export const tours: Record<Lesson, TourStep[]> = {
  intro: [
    {
      tab: 'fridge',
      target: 'categories',
      title: 'Что есть дома?',
      text: 'Выберите раздел для продуктов, бытовой химии или аптечки.',
    },
    {
      tab: 'fridge',
      target: 'add',
      title: 'Пополните запасы',
      text: 'Плюс открывает форму с количеством и сроком годности. Можно добавить товар сейчас или продолжить обзор.',
      action: 'exit',
    },
    {
      tab: 'fridge',
      target: 'item',
      title: 'Быстрые действия',
      text: 'Смахните товар вправо, чтобы перенести его в покупки. Свайп влево сразу удаляет товар.',
      action: 'exit',
    },
    {
      tab: 'shopping',
      target: 'shopping',
      title: 'Один список на всех',
      text: 'Добавьте покупку здесь. Остальные участники дома увидят её в своём списке.',
      action: 'exit',
    },
    {
      tab: 'pick',
      target: 'roll',
      title: 'Что приготовить?',
      text: 'Кубик предложит блюдо по вашим запасам. Если холодильник пуст, выберите «Докупить всё».',
      action: 'exit',
    },
    {
      tab: 'recipes',
      target: 'filters',
      title: 'Соберите свою книгу рецептов',
      text: 'Ищите блюда по продуктам, добавляйте свои или сохраняйте понравившиеся сердечком.',
    },
    {
      tab: 'profile',
      target: 'household',
      title: 'Вместе удобнее',
      text: 'Здесь можно пригласить близких по почте. Все уроки доступны в «Помощи и обучении».',
      action: 'exit',
    },
  ],
  dinner: [
    {
      tab: 'fridge',
      target: 'nav-pick',
      title: 'Приготовим ужин?',
      text: 'Дома есть курица, макароны и сыр. Нажмите «Подобрать», чтобы найти идею для ужина.',
    },
    {
      tab: 'pick',
      target: 'almost',
      title: 'Заглянем в магазин',
      text: 'Выберите «Немного докупить». Так Homie предложит и блюда, для которых не хватает пары продуктов.',
    },
    {
      tab: 'pick',
      target: 'roll',
      title: 'Бросьте кубик',
      text: 'Нажмите «Подобрать рецепт». Для урока мы подготовили пасту с курицей.',
      action: 'wait',
    },
    {
      tab: 'pick',
      target: 'missing',
      title: 'Не хватает только сливок',
      text: 'Нажмите «Добавить недостающее в покупки». Продукты, которые уже есть дома, в список не попадут.',
      action: 'wait',
    },
    {
      tab: 'pick',
      target: 'nav-shopping',
      title: 'Проверим список',
      text: 'Откройте «Покупки», чтобы увидеть добавленный продукт.',
    },
    {
      tab: 'shopping',
      target: 'cream',
      title: 'Ужин спланирован!',
      text: 'Сливки уже в списке. Когда купите их, поставьте галочку и перенесите в запасы.',
    },
  ],
  fridge: [
    {
      tab: 'fridge',
      target: 'add',
      title: 'Количество и срок',
      text: 'Через плюс укажите количество, дату и за сколько дней напомнить. Товары с близким сроком появятся вверху.',
      action: 'exit',
    },
    {
      tab: 'fridge',
      target: 'barcode',
      title: 'Добавление по штрихкоду',
      text: 'Сканер заполняет название и единицы товара. Доступно после входа с разрешением на камеру.',
      action: 'exit',
    },
    {
      tab: 'fridge',
      target: 'item',
      title: 'Быстрые действия',
      text: 'Свайп вправо переносит товар в покупки, влево сразу удаляет. В меню «⋯» можно изменить остаток и включить автодобавление в покупки.',
      action: 'exit',
    },
  ],
  shopping: [
    {
      tab: 'shopping',
      target: 'shopping',
      title: 'Запишите, что купить',
      text: 'Введите название, количество и выберите категорию. Все участники дома увидят изменения.',
      action: 'exit',
    },
    {
      tab: 'shopping',
      target: 'check',
      title: 'Уже купили?',
      text: 'Нажмите на кружок рядом с товаром, чтобы изменить отметку о покупке.',
    },
    {
      tab: 'shopping',
      target: 'move',
      title: 'Верните в запасы',
      text: 'У купленного товара нажмите на название раздела, чтобы перенести его в запасы.',
      action: 'exit',
    },
  ],
  pick: [
    {
      tab: 'pick',
      target: 'meal',
      title: 'Выберите приём пищи',
      text: 'Можно искать только завтраки или ужины. Оставьте «Любое блюдо», чтобы увидеть больше вариантов.',
    },
    {
      tab: 'pick',
      target: 'almost',
      title: 'Сколько готовы докупить?',
      text: 'Выберите блюда из запасов, разрешите докупить до трёх продуктов или используйте «Докупить всё».',
    },
    {
      tab: 'pick',
      target: 'source',
      title: 'Откуда взять идеи?',
      text: 'Можно ограничиться избранным или рецептами вашего дома.',
    },
    {
      tab: 'pick',
      target: 'roll',
      title: 'Пусть решит кубик',
      text: 'Откройте результат, сохраните рецепт или одним нажатием добавьте недостающее в покупки.',
      action: 'exit',
    },
  ],
  recipes: [
    {
      tab: 'recipes',
      target: 'search',
      title: 'Поиск по названию и продукту',
      text: 'Введите блюдо или ингредиент, например «сыр».',
      action: 'exit',
    },
    {
      tab: 'recipes',
      target: 'filters',
      title: 'Что можно приготовить?',
      text: '«По продуктам» учитывает запасы. Нажмите сердечко на рецепте, чтобы найти его в «Сохранённых».',
    },
    {
      tab: 'recipes',
      target: 'create',
      title: 'Семейные рецепты',
      text: 'Запишите ингредиенты и шаги приготовления. Рецепт появится во вкладке «Мои».',
      action: 'exit',
    },
    {
      tab: 'recipes',
      target: 'plan',
      title: 'Меню на неделю · Plus',
      text: 'Выберите день и приём пищи. Блюдо можно запланировать и из самого рецепта.',
    },
  ],
  profile: [
    {
      tab: 'profile',
      target: 'plus',
      title: 'Homie Plus',
      text: 'Здесь можно посмотреть возможности подписки для всего дома.',
      action: 'exit',
    },
    {
      tab: 'profile',
      target: 'household',
      title: 'Дом и участники',
      text: 'Назовите дом и пригласите близких по почте. Запасы и покупки станут общими.',
      action: 'exit',
    },
    {
      tab: 'profile',
      target: 'notifications',
      title: 'Уведомления по желанию',
      text: 'Настройте напоминания и тихие часы, когда захотите. Разрешение для завершения урока не требуется.',
      action: 'exit',
    },
  ],
};
