# 🚀 Быстрая справка - Best Practices

## 📦 Импорты

```typescript
// Fixtures
import { test, expect } from './fixtures/custom-fixtures';
import { TestData, TestDataGenerator } from './fixtures/test-data';

// Page Objects
import { BasePage } from './pages/BasePage';
import { FeedbackPage } from './pages/FeedbackPage';

// Allure
import { allure } from 'allure-playwright';
```

---

## 🎯 Структура теста

```typescript
test('Название теста', async ({ pageWithScreenshots, autoLog }) => {
  // Setup
  await allure.id('TEST-ID');
  await allure.description('Описание');
  await allure.label('story', 'Story Name');
  
  // Page Object
  const basePage = new BasePage(pageWithScreenshots);
  
  // Действия
  await basePage.goto(TestData.urls.feedback);
  await basePage.checkH1Heading(TestData.expectedContent.feedback);
  
  // Проверки
  expect(result, 'Описательное сообщение').toBe(expected);
});
```

---

## 📊 Тестовые данные

### Генерация данных
```typescript
TestDataGenerator.generateEmail('user')        // user-1234567890@example.com
TestDataGenerator.generatePhoneNumber()        // +79123456789
TestDataGenerator.generateINN()                // 123456789012
TestDataGenerator.generateCaseNumber()         // 123456
TestDataGenerator.generateName()               // Иван
```

### Константы
```typescript
TestData.company.inn                           // 7707067683
TestData.urls.feedback                         // /feedback
TestData.forms.brokerCheck.name                // Тест
TestData.timeouts.medium                       // 5000
TestData.locations.moscow.latitude             // 55.7558
TestData.expectedContent.contacts              // контакт
```

---

## 🛠 Helper-методы BasePage

```typescript
const basePage = new BasePage(page);

// Навигация
await basePage.checkFirstLinkNavigation();
await basePage.checkFirstButtonNavigation();

// Проверка контента
await basePage.checkDocumentLinks();           // PDF/DOC
await basePage.checkContactLinks();            // tel:, mailto:

// Безопасное ожидание
await basePage.safeWaitForElement(
  locator, 
  'Описание элемента', 
  timeout
);

// Логирование
basePage.log('Сообщение', 'info');            // ✅
basePage.log('Предупреждение', 'warn');        // ⚠️
basePage.log('Ошибка', 'error');               // ❌
```

---

## 🎨 Custom Fixtures

### Базовые
```typescript
test('Тест', async ({ pageWithScreenshots, autoLog }) => {
  // autoLog - автоматическое логирование
  // pageWithScreenshots - авто-скриншоты при ошибках
});
```

### С геолокацией
```typescript
import { testWithLocation as test } from './fixtures/custom-fixtures';

test('Тест карты', async ({ page, context }) => {
  // Геолокация уже предоставлена
});
```

### С адаптивным таймаутом
```typescript
import { testWithAdaptiveTimeout as test } from './fixtures/custom-fixtures';

test('Тест', async ({ page, adaptiveTimeout }) => {
  test.setTimeout(adaptiveTimeout); // 60s/90s
});
```

---

## ✅ Assertions

### Базовые
```typescript
expect(value, 'Описание').toBe(expected);
expect(count, `Найдено: ${count}`).toBeGreaterThan(5);
expect(text, 'Текст должен содержать').toContain('слово');
```

### Элементы
```typescript
await expect(element, 'Описание').toBeVisible({ timeout: 5000 });
await expect(element, 'Описание').toBeEnabled();
await expect(element, 'Описание').toHaveText('текст');
```

---

## 📊 Отчеты

### Команды
```bash
npm test                    # Запуск тестов
npm run report:show         # HTML отчет (быстро)
npm run allure:generate     # Генерация Allure
npm run allure:serve        # Allure отчет
```

### Метки Allure
```typescript
await allure.id('TEST-123');
await allure.description('Описание теста');
await allure.label('story', 'User Story');
await allure.label('severity', 'critical');
await allure.tag('smoke');
await allure.parameter('URL', page.url());
```

---

## 🔍 Обработка ошибок

### Try-catch
```typescript
try {
  await element.click();
} catch (error) {
  this.log(`Ошибка клика: ${error.message}`, 'warn');
  throw error;  // или обработать
}
```

### Catch с контекстом
```typescript
await expect(element).toBeVisible().catch((error) => {
  this.log(`Элемент не виден: ${error.message}`, 'warn');
});
```

---

## 🎯 Типичные паттерны

### Проверка формы
```typescript
const basePage = new BasePage(page);
const formPage = new FormPage(page);

await formPage.goto('/form-path');
await basePage.checkH1Heading();

// Заполнение
await formPage.fillFirstField(TestData.forms.brokerCheck.name);

// Проверка
const isVisible = await basePage.safeWaitForElement(
  submitButton,
  'Кнопка отправки',
  TestData.timeouts.medium
);
expect(isVisible).toBe(true);
```

### Проверка страницы с контентом
```typescript
const basePage = new BasePage(page);

await basePage.goto('/page-path');
await basePage.checkH1Heading(TestData.expectedContent.policy);
await basePage.scrollToBottom();

// Проверка контента
await basePage.checkDocumentLinks();
await basePage.checkContactLinks();
await basePage.checkFirstLinkNavigation();

await basePage.checkPageStructure(TestData.expectedContent.policy);
```

---

## 📝 Чек-лист для нового теста

- [ ] Используется `pageWithScreenshots` и `autoLog`
- [ ] Тестовые данные из `TestData` или генераторов
- [ ] Используются helper-методы вместо дублирования
- [ ] Все assertions с описательными сообщениями
- [ ] Обработка ошибок с логированием
- [ ] Добавлены Allure метки (id, description, story)
- [ ] Используется Page Object Model

---

## 🚨 Частые ошибки

### ❌ Не делайте так:
```typescript
// Хардкод
await page.goto('/feedback');
await formPage.fillFirstField('Тест');

// Молчаливый catch
.catch(() => {});

// Assertions без описания
expect(count).toBeGreaterThan(5);
```

### ✅ Делайте так:
```typescript
// Константы
await page.goto(TestData.urls.feedback);
await formPage.fillFirstField(TestData.forms.brokerCheck.name);

// Логирование ошибок
.catch((error) => {
  this.log(`Ошибка: ${error.message}`, 'warn');
});

// Описательные assertions
expect(count, `Найдено: ${count}`).toBeGreaterThan(5);
```

---

## 📚 Дополнительные ресурсы

- **Полное руководство:** [BEST-PRACTICES-GUIDE.md](BEST-PRACTICES-GUIDE.md)
- **Примеры миграции:** [MIGRATION-EXAMPLE.md](MIGRATION-EXAMPLE.md)
- **Сводка улучшений:** [IMPROVEMENTS-SUMMARY.md](IMPROVEMENTS-SUMMARY.md)
