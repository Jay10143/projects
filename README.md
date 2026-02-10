# RGS Autotests — SMOKE + REGRESS + API

Единый проект автотестов для сайта rgs.ru, объединяющий smoke-тесты, regression-тесты и API-тесты. Написан на Playwright + TypeScript с использованием паттерна Page Object Model.

## 📊 Статистика тестов

| Набор | Chrome | Safari | Mobile | API | Всего |
|-------|--------|--------|--------|-----|-------|
| **SMOKE PROD** | 34 | 34 | — | — | 68 |
| **SMOKE TEST** | 34 | 34 | — | — | 68 |
| **REGRESS** | 87 | 87 | 2 | — | 176 |
| **API** | — | — | — | 30 | 30 |
| **ИТОГО** | — | — | — | — | **342** |

## 🎯 Playwright Projects (чекбоксы в UI)

Проект использует Playwright projects для переключения между наборами тестов:

1. **SMOKE PROD › Chrome** — smoke-тесты на PROD (www.rgs.ru)
2. **SMOKE PROD › Safari** — smoke-тесты на PROD (Safari)
3. **SMOKE TEST › Chrome** — smoke-тесты на TEST (rgsru-test.rgs.ru)
4. **SMOKE TEST › Safari** — smoke-тесты на TEST (Safari)
5. **REGRESS › Chrome** — regression-тесты (Chrome)
6. **REGRESS › Safari** — regression-тесты (Safari)
7. **REGRESS › Mobile Chrome** — mobile-тесты (Pixel 5)
8. **REGRESS › Mobile Safari** — mobile-тесты (iPhone 13)
9. **API** — API-тесты

## 📁 Структура проекта

```
rgs-autotests/
├── tests/
│   ├── smoke/                          # SMOKE-тесты
│   │   ├── smoke-tests.spec.ts         # 32 smoke-теста
│   │   ├── email-verification.spec.ts  # 2 email-теста
│   │   ├── pages/                      # Page Objects для smoke
│   │   │   ├── BasePage.ts            # Базовый POM с smart locators
│   │   │   ├── MainPage.ts
│   │   │   ├── ProductPage.ts
│   │   │   └── ...
│   │   └── fixtures/
│   │       ├── custom-fixtures.ts
│   │       └── test-data.ts
│   │
│   ├── regress/                        # REGRESS-тесты
│   │   ├── *.spec.ts                   # 15 UI spec-файлов
│   │   ├── pages/                      # Page Objects для regress
│   │   │   ├── BasePage.ts
│   │   │   ├── MainPage.ts
│   │   │   ├── ChatbotPage.ts
│   │   │   └── ...
│   │   ├── fixtures/
│   │   │   └── custom-test.ts          # NetworkMonitor, custom matchers
│   │   ├── constants/                  # Константы
│   │   ├── types/                      # TypeScript types
│   │   ├── utils/                      # Утилиты
│   │   └── helpers/                    # Helpers
│   │
│   ├── api/                            # API-тесты
│   │   ├── email-verification-api.spec.ts
│   │   ├── feedback-form-api.spec.ts
│   │   └── ...
│   │
│   └── seed.spec.ts                    # Seed-тест
│
├── scripts/                            # Утилиты (из SMOKE.RGS)
├── docs/                               # Документация
├── playwright.config.ts                # Единый конфиг с 9 projects
├── playwright.api.config.ts            # Отдельный для API
├── package.json                        # Объединённые dependencies
└── tsconfig.json                       # ESM-конфиг
```

## 🚀 Установка

```bash
npm install
```

## 🧪 Запуск тестов

### SMOKE-тесты

```bash
# PROD окружение (www.rgs.ru)
npm run test:smoke              # Chrome
npm run test:smoke:prod         # Chrome (алиас)
npm run test:smoke:prod:safari  # Safari
npm run test:smoke:prod:all     # Chrome + Safari

# TEST окружение (rgsru-test.rgs.ru)
npm run test:smoke:test         # Chrome
npm run test:smoke:test:safari  # Safari
npm run test:smoke:test:all     # Chrome + Safari

# С видимым браузером
npm run test:smoke:headed
```

### REGRESS-тесты

```bash
npm run test:regress            # Chrome
npm run test:regress:safari     # Safari
npm run test:regress:mobile     # Mobile Chrome (Pixel 5)
npm run test:regress:all        # Chrome + Safari
npm run test:regress:headed     # С видимым браузером
```

### API-тесты

```bash
npm run test:api                # API-тесты
npm run test:api:config         # С отдельным конфигом
npm run test:api:ui             # UI-режим для API
npm run test:api:debug          # Debug для API
```

### Все тесты

```bash
npm test                        # Все тесты (все projects)
npm run test:ui                 # Playwright UI с чекбоксами
npm run test:headed             # Все с видимым браузером
npm run test:debug              # Debug-режим
```

### Запуск по grep

```bash
# По ID теста (smoke)
npm test -- --grep "@allure.id:2"

# По названию
npm test -- --grep "Политика обработки"

# Конкретный файл
npm test -- tests/smoke/smoke-tests.spec.ts

# Конкретный project
npm test -- --project="SMOKE PROD › Chrome"
```

## 📊 Отчёты

### Allure Report

```bash
npm run allure:generate         # Генерация из allure-results
npm run allure:open             # Открыть сгенерированный
npm run allure:serve            # Быстрый просмотр
```

### HTML Report (Playwright)

```bash
npm run test:report             # playwright show-report
```

### Очистка

```bash
npm run clean                   # Удалить все артефакты
```

## 🏗️ Архитектура

### Page Object Model (POM)

Оба набора тестов (SMOKE и REGRESS) используют POM, но с разными реализациями:

**SMOKE** — smart locator healing:
```typescript
const basePage = new BasePage(page);
await basePage.goto('/about/politika');
await basePage.checkH1Heading('политика');
```

**REGRESS** — custom fixtures + NetworkMonitor:
```typescript
import { test, expect } from './fixtures/custom-test';

test('Test name', async ({ mainPage, networkMonitor }) => {
  await mainPage.goto();
  // ...
  networkMonitor.expectNoErrors();
});
```

### Ключевые особенности

**SMOKE:**
- ✅ Smart locator healing (BasePage с fallback-стратегиями)
- ✅ Строгая проверка H1 (ровно один H1 на странице)
- ✅ Allure metadata annotations (`@allure.id:N`)
- ✅ Поддержка PROD и TEST окружений

**REGRESS:**
- ✅ NetworkMonitor (отслеживание 4xx/5xx)
- ✅ Custom matchers (toHaveHoverEffect, toHaveRedColor, toBeClickable)
- ✅ Path aliases (`@pages/*`, `@fixtures/*`, etc.)
- ✅ Comprehensive TypeScript types
- ✅ Mobile testing support

**API:**
- ✅ Отдельный конфиг (playwright.api.config.ts)
- ✅ API endpoint testing
- ✅ Rate limiting tests
- ✅ Email verification flows

## ⚙️ Конфигурация

### Retries
- **Локально**: 1 retry
- **CI/CD**: 2 retries

### Workers
- **Локально**: 4 workers
- **CI/CD**: 2 workers

### Timeouts
- **Тест**: 60 секунд
- **SMOKE Chrome action**: 15 секунд, navigation: 60 секунд
- **SMOKE Safari action**: 30 секунд, navigation: 90 секунд (Safari медленнее с SPA)
- **REGRESS action**: 10 секунд, navigation: 30 секунд
- **API action**: 15 секунд

### Reporters
- List (console)
- JSON (`test-results/test-results.json`)
- JUnit (`test-results/junit-results.xml`)
- Allure (`allure-results/`)
- HTML (`playwright-report/`)

## 🔧 Утилиты

### TypeScript проверка

```bash
npm run typecheck
```

### Linting & Formatting

```bash
npm run lint                    # ESLint
npm run lint:fix                # ESLint с автофиксом
npm run format                  # Prettier
npm run format:check            # Проверка форматирования
npm run validate                # typecheck + lint + format
```

### Codegen

```bash
npx playwright codegen https://www.rgs.ru
```

## 📝 Документация

- [CLAUDE.md](CLAUDE.md) — инструкции для Claude Code
- [TEST_CASES.md](TEST_CASES.md) — все тест-кейсы с шагами
- [CHANGELOG.md](CHANGELOG.md) — история изменений
- [ENVIRONMENTS.md](ENVIRONMENTS.md) — описание окружений

## 🎯 Best Practices

✅ **Separation of Concerns** — smoke и regress полностью независимы
✅ **DRY** — переиспользование через POM
✅ **Типобезопасность** — TypeScript strict mode
✅ **Явные ожидания** — expect с таймаутами
✅ **Приоритет ролевым селекторам** — getByRole > getByText > CSS
✅ **Независимость тестов** — каждый тест может запускаться отдельно
✅ **Trace & Screenshots** — сохранение на failure
✅ **Allure integration** — детальные отчёты

## 🔄 Миграция с отдельных проектов

Этот проект объединяет:
- **SMOKE.RGS** → `tests/smoke/`
- **regress-tests** → `tests/regress/` + `tests/api/`

Все команды и тесты работают точно так же, как в отдельных проектах.

## 📦 Зависимости

- `@playwright/test` ^1.58.0
- `typescript` ^5.3.0
- `allure-playwright` ^3.4.5
- `allure-js-commons` ^3.0.1 (для smoke)
- `dotenv` ^16.3.1
- `eslint` + `prettier`

## 🤝 Контрибьюция

При добавлении новых тестов:
1. Выбери правильную папку (`smoke` или `regress`)
2. Следуй паттерну Page Object Model
3. Добавь тест-кейс в `TEST_CASES.md`
4. Запусти `npm run validate` перед коммитом

## 📄 Лицензия

MIT
