# 📚 Руководство по Best Practices

Это руководство описывает лучшие практики, реализованные в проекте автотестов РГС.

## 🎯 Содержание

1. [Использование тестовых данных](#использование-тестовых-данных)
2. [Custom Fixtures](#custom-fixtures)
3. [Helper-методы BasePage](#helper-методы-basepage)
4. [Обработка ошибок](#обработка-ошибок)
5. [Отчетность](#отчетность)

---

## Использование тестовых данных

### Импорт тестовых данных

```typescript
import { TestData, TestDataGenerator } from './fixtures/test-data';
```

### Генерация динамических данных

```typescript
// Генерация email
const email = TestDataGenerator.generateEmail('test');
// Результат: test-1234567890@example.com

// Генерация телефона
const phone = TestDataGenerator.generatePhoneNumber();
// Результат: +79123456789

// Генерация номера дела
const caseNumber = TestDataGenerator.generateCaseNumber();
// Результат: 123456
```

### Использование константных данных

```typescript
// Данные компании

// URL пути
await page.goto(TestData.urls.feedback);

// Данные форм
await formPage.fillFirstField(TestData.forms.brokerCheck.name);

// Таймауты
const timeout = TestData.timeouts.medium; // 5000
```

### Валидация данных

```typescript
import { TestDataValidator } from './fixtures/test-data';

// Проверка email
TestDataValidator.isValidEmail('test@example.com'); // true

// Проверка ИНН
TestDataValidator.isValidINN('7707067683'); // true

// Проверка телефона
TestDataValidator.isValidPhone('+79123456789'); // true
```

---

## Custom Fixtures

### Базовые fixtures с автологированием

```typescript
import { test, expect } from './fixtures/custom-fixtures';

test('Мой тест', async ({ page, autoLog }) => {
  // autoLog автоматически логирует начало и конец теста
  await page.goto('/');
});
```

Вывод в консоль:
```
▶️  Запуск теста: Мой тест
   Проект: chromium
   Файл: tests/my-test.spec.ts:10
✅ Тест завершен: Мой тест
   Статус: passed
   Длительность: 2.45s
```

### Fixture с автоматическими скриншотами

```typescript
import { test } from './fixtures/custom-fixtures';

test('Тест с авто-скриншотами', async ({ pageWithScreenshots }) => {
  // При ошибке автоматически создастся скриншот
  await pageWithScreenshots.goto('/');
  // ... тест ...
});
```

### Fixture с геолокацией

```typescript
import { testWithLocation as test } from './fixtures/custom-fixtures';

test('Тест карты офисов', async ({ page, context }) => {
  // Геолокация уже предоставлена (Москва по умолчанию)
  await page.goto('/karta-ofisov');
});

// Или с кастомной геолокацией
test.use({ 
  geoLocation: { latitude: 45.0355, longitude: 38.9753 } // Краснодар
});
```

### Fixture с адаптивными таймаутами

```typescript
import { testWithAdaptiveTimeout as test } from './fixtures/custom-fixtures';

test('Тест с адаптивным таймаутом', async ({ page, adaptiveTimeout }) => {
  test.setTimeout(adaptiveTimeout); // 60s для Chromium, 90s для WebKit
  await page.goto('/slow-page');
});
```

### Fixture с метриками производительности

```typescript
import { testWithPerformance as test } from './fixtures/custom-fixtures';

test('Тест производительности', async ({ page, performanceMetrics }) => {
  
  await page.goto('/');
  
  // После теста автоматически выведется длительность
});
```

---

## Helper-методы BasePage

### Проверка навигации по ссылкам

```typescript
const basePage = new BasePage(page);

// Вместо дублирования кода
await basePage.checkFirstLinkNavigation();
```

Заменяет:
```typescript
// ❌ Старый подход (дублировался в каждом тесте)
const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
const firstLink = links.first();
if (await firstLink.count() > 0) {
  const href = await firstLink.getAttribute('href');
  if (href && !href.startsWith('#')) {
    await firstLink.click();
    await page.waitForLoadState('domcontentloaded', { timeout: 8000 });
    await page.goBack();
  }
}
```

### Проверка навигации по кнопкам

```typescript
await basePage.checkFirstButtonNavigation();
```

### Проверка документов (PDF/DOC)

```typescript
const hasDocuments = await basePage.checkDocumentLinks();
if (hasDocuments) {
}
```

### Проверка контактов

```typescript
const hasContacts = await basePage.checkContactLinks();
if (hasContacts) {
}
```

### Безопасное ожидание элемента

```typescript
const button = page.locator('button.submit');
const isVisible = await basePage.safeWaitForElement(
  button,
  'Кнопка отправки',
  5000
);

if (isVisible) {
  await button.click();
}
```

---

## Обработка ошибок

### Логирование в BasePage

Все Page Objects наследуют метод `log()`:

```typescript
protected log(message: string, level: 'info' | 'warn' | 'error' = 'info'): void
```

Использование:

```typescript
this.log('Страница загружена', 'info');     // ✅ [ClassName] Страница загружена
this.log('Элемент не найден', 'warn');       // ⚠️  [ClassName] Элемент не найден
this.log('Критическая ошибка', 'error');     // ❌ [ClassName] Критическая ошибка
```

### Обработка ошибок с контекстом

```typescript
// ❌ Плохо
try {
  await element.click();
} catch (e) {
  // Молчаливо игнорируем
}

// ✅ Хорошо
try {
  await element.click();
} catch (error) {
  this.log(`Не удалось кликнуть: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
  // Или пробрасываем дальше
  throw error;
}
```

### Информативные assertions

```typescript
// ❌ Плохо
expect(count).toBeGreaterThan(5);

// ✅ Хорошо
expect(count, 
  `Количество элементов должно быть > 5, найдено: ${count}`
).toBeGreaterThan(5);
```

---

## Отчетность

### HTML Reporter (быстрый просмотр)

```bash
# Запуск тестов
npm test

# Просмотр HTML отчета
npm run report:show
```

HTML reporter генерируется автоматически и открывается моментально после тестов.

### Allure Reporter (детальный отчет)

```bash
# Запуск тестов
npm test

# Генерация Allure отчета
npm run allure:generate

# Просмотр Allure отчета
npm run allure:serve
```

### Метки и описания в тестах

```typescript
import { allure } from 'allure-playwright';

test('Мой тест', async ({ page }) => {
  await allure.id('TEST-123');
  await allure.description('Подробное описание теста');
  await allure.label('story', 'User Registration');
  await allure.label('severity', 'critical');
  await allure.tag('smoke');
  await allure.tag('regression');
  
  // ... тест ...
});
```

---

## Примеры использования

### Полный пример теста с best practices

```typescript
import { test, expect } from './fixtures/custom-fixtures';
import { TestData, TestDataGenerator } from './fixtures/test-data';
import { BasePage } from './pages/BasePage';

test.describe('Регистрация пользователя', () => {
  test('Успешная регистрация', async ({ pageWithScreenshots }) => {
    // Используем тестовые данные
    const email = TestDataGenerator.generateEmail('user');
    const phone = TestDataGenerator.generatePhoneNumber();
    
    // Используем Page Object
    const basePage = new BasePage(pageWithScreenshots);
    await basePage.goto(TestData.urls.feedback);
    
    // Используем helper-методы
    await basePage.checkPageStructure('регистрация');
    
    // Информативные assertions
    const heading = pageWithScreenshots.locator('h1');
    const headingText = await heading.textContent();
    expect(headingText, 
      `Заголовок должен содержать "Регистрация", получен: "${headingText}"`
    ).toContain('Регистрация');
    
    // Безопасное ожидание
    const submitButton = pageWithScreenshots.locator('button[type="submit"]');
    const isVisible = await basePage.safeWaitForElement(
      submitButton,
      'Кнопка отправки формы'
    );
    
    expect(isVisible, 'Кнопка отправки должна быть видимой').toBe(true);
  });
});
```

---

## Чек-лист Best Practices

### ✅ Структура тестов
- [ ] Используются Page Objects
- [ ] Тестовые данные вынесены в fixtures
- [ ] Нет хардкода в тестах
- [ ] Тесты независимы друг от друга

### ✅ Обработка ошибок
- [ ] Все catch блоки логируют ошибки
- [ ] Используются информативные сообщения
- [ ] Критические ошибки пробрасываются дальше

### ✅ Assertions
- [ ] Все assertions содержат описательные сообщения
- [ ] Сообщения включают актуальные значения

### ✅ Ожидания
- [ ] Используются явные ожидания
- [ ] Таймауты адаптированы под браузер
- [ ] Избегается `waitForTimeout` где возможно

### ✅ Отчетность
- [ ] Тесты содержат Allure метки
- [ ] HTML reporter настроен
- [ ] Скриншоты создаются при ошибках

---

## Дополнительные ресурсы

- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Page Object Model](https://playwright.dev/docs/pom)
- [Test Fixtures](https://playwright.dev/docs/test-fixtures)
- [Allure Report](https://docs.qameta.io/allure/)
