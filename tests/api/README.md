# API тесты

Этот каталог содержит API тесты для форм сайта RGS.

## Запуск

### Запуск всех API тестов
```bash
npm run test:api
```

### Запуск с UI режимом
```bash
npm run test:api:ui
```

### Запуск в режиме отладки
```bash
npm run test:api:debug
```

### Запуск конкретного файла
```bash
npm run test:api -- mortgage-form-api.spec.ts
```

### Запуск конкретного теста
```bash
npm run test:api -- -g "успешная заявка"
```

## Структура

- `mortgage-form-api.spec.ts` - API тесты для ипотечной формы

## Особенности

- API тесты запускаются отдельной командой и не влияют на UI тесты (`npm test`)
- Используется отдельный конфиг `playwright.api.config.ts`
- Тесты не отправляют реальные формы через UI, только через API
- Результаты сохраняются в `playwright-api-report/`

## Добавление новых API тестов

1. Создайте новый файл в `tests/api/` с именем `<feature>-api.spec.ts`
2. Используйте контекст `request` из Playwright для отправки HTTP запросов
3. Проверяйте статус коды и структуру ответов

## Пример

```typescript
test('Отправка формы', async ({ request }) => {
  const response = await request.post('https://www-api.rgs.ru/api/v1/endpoint', {
    data: { /* данные формы */ },
    headers: { /* заголовки */ }
  });
  
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.title).toMatch(/^I-\d+$/);
});
```

## Отчеты

- HTML отчет: `playwright-api-report/index.html`
- JSON результаты: `test-results/api-results.json`
