# 🎯 Автотесты РГС - Smoke Testing

Автоматизированные smoke-тесты для сайта rgs.ru с использованием Playwright и Page Object Model.

## ✅ Что тестируется

- 29 основных страниц сайта
- Загрузка и отображение контента
- Работа форм и навигации
- Функциональность на Chromium и Safari

## 🚀 Быстрый старт

```bash
# Установка зависимостей
npm install

# Запуск всех тестов
npm test

# Запуск с визуализацией
npm run test:headed

# Запуск в конкретном браузере
npm run test:chrome
npm run test:safari

# С Allure отчетом
npm test
npm run allure:generate
npm run allure:serve
```

## 📊 Структура проекта

```
├── tests/
│   ├── smoke-tests.spec.js         # 29 smoke-тестов
│   ├── performance-check.spec.js   # Тесты производительности
│   └── pages/                      # Page Object Model
│       ├── BasePage.js             # ✅ Базовый класс с точными локаторами
│       ├── MainPage.js             # ✅ Главная страница
│       ├── ProductPage.js          # ✅ Страницы продуктов (ОСАГО и тд)
│       ├── FormPage.js             # ✅ Формы
│       ├── NewsPage.js
│       ├── OfficeMapPage.js
│       ├── FeedbackPage.js
│       └── InsuranceRulesPage.js
├── scripts/
│   ├── analyze-page-structure.js  # Анализ структуры сайта
│   ├── update-locators.js         # 🔄 Актуализация локаторов
│   ├── page-structures.json       # Сохраненная структура
│   └── locators-health.json       # Статус локаторов
├── playwright.config.js
├── package.json
└── README.md
```

## 🎯 Особенности

### ✅ Точные локаторы с реального сайта

Все локаторы получены путем анализа реальной структуры сайта:

```javascript
// ❌ Было (общие предположения)
this.banner = page.locator('[class*="banner"]');

// ✅ Стало (точные локаторы с сайта)
this.banner = page.locator('.slider-navigation, .slider');
this.h1 = page.locator('h1.title--h1');
this.menuButton = page.locator('button.action-item:has-text("Меню")');
```

### 🔄 Система актуализации локаторов

Запускайте периодически для проверки:

```bash
# Анализ структуры сайта (получить новые локаторы)
node scripts/analyze-page-structure.js

# Проверка актуальности текущих локаторов
node scripts/update-locators.js
```

**Результат**: Скрипт предупредит если локаторы устарели!

### 📊 Что проверяют скрипты актуализации:

1. **analyze-page-structure.js**:
   - Открывает основные страницы
   - Анализирует DOM структуру
   - Сохраняет классы, ID, теги элементов
   - Генерирует `page-structures.json`

2. **update-locators.js**:
   - Проверяет все текущие локаторы
   - Считает найденные элементы
   - Выявляет устаревшие локаторы
   - Генерирует `locators-health.json`

## 📋 Список тестов

1. ✅ Политика обработки ПД
2. ✅ Финансовый уполномоченный
3. ✅ Правила страхования
4. ✅ Информация для получателей страховых услуг
5. ✅ Пользовательское соглашение
... и еще 24 теста

## 🔧 Конфигурация

### Браузеры:
- ✅ Chromium (Desktop Chrome)
- ✅ WebKit (Safari)

### Timeouts:
- Обычные страницы: 60s
- Медленные страницы: 120s

### Особенности:
- Геолокация для карт (Москва)
- Скриншоты при ошибках
- Видео для упавших тестов
- Мониторинг производительности

## 📊 Отчеты

### Allure Report
```bash
npm run allure:generate  # Генерация
npm run allure:serve     # Открыть в браузере
```

### HTML Report
```bash
npx playwright show-report
```

## 🔄 Workflow обновления локаторов

### Когда обновлять локаторы?

- 🔸 После редизайна сайта
- 🔸 При изменении CSS классов
- 🔸 Если тесты начали падать массово
- 🔸 Раз в месяц для профилактики

### Как обновить локаторы:

1. **Проверка актуальности**:
```bash
node scripts/update-locators.js
```

2. **Если устарели - анализ новой структуры**:
```bash
node scripts/analyze-page-structure.js
```

3. **Обновление Page Objects**:
   - Откройте `scripts/page-structures.json`
   - Посмотрите новые классы/ID
   - Обновите соответствующие Page Objects

4. **Тестирование**:
```bash
npm test
```

## 💡 Best Practices

### ✅ DO:
- Используйте точные классы с сайта
- Обновляйте локаторы при изменениях
- Запускайте `update-locators.js` периодически
- Используйте Page Object Model
- Добавляйте fallback локаторы

### ❌ DON'T:
- Не используйте XPath без необходимости
- Не полагайтесь на позиционные селекторы (`:nth-child`)
- Не используйте `data-testid` если их нет на сайте
- Не делайте слишком общие локаторы `[class*="btn"]`

## 🐛 Troubleshooting

### Тесты падают из-за локаторов?

```bash
# 1. Проверьте какие локаторы не работают
node scripts/update-locators.js

# 2. Проанализируйте текущую структуру
node scripts/analyze-page-structure.js

# 3. Обновите Page Objects с новыми классами
```

### Медленная загрузка?

Это нормально для автотестов - Playwright ждет все ресурсы (аналитика, метрики).
Вручную страница визуально готова быстрее.

## 📞 Контакты

- Автотесты созданы для РГС
- Используют реальные локаторы с сайта
- Автоматическая актуализация встроена

---

**Версия**: 3.0  
**Последнее обновление локаторов**: см. `scripts/locators-health.json`  
**Статус**: ✅ Все 29 тестов работают с точными локаторами!
