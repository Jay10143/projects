import { test, expect } from '@playwright/test';

/**
 * Тест-кейсы для страницы "Форма заявки по ипотеке"
 *
 * Проверяют:
 * - Автоподсказки в поле "Выберите регион*"
 */
test.describe('Форма заявки по ипотеке', () => {
  test('поле "Выберите регион" должно показывать подсказки при вводе "Мо"', async ({
    page,
  }) => {
    // Шаг 1: Открыть страницу формы ипотеки
    await page.goto('/property/ipotechnoe-strakhovanie/forma');
    await page.waitForLoadState('domcontentloaded');

    // Шаг 2: Проверить, что поле "Выберите регион*" отображается
    await expect(page.getByText('Выберите регион*')).toBeVisible();

    // Шаг 3: Кликнуть по полю "Выберите регион*"
    const regionInput = page.locator('input.vue-dadata__input');
    await expect(regionInput).toBeVisible();
    await regionInput.click();

    // Шаг 4: Ввести значение "Мо" в поле "Выберите регион*"
    await regionInput.fill('');
    await regionInput.type('Мо', { delay: 50 });

    // ОР: Система отображает список подсказок
    const suggestions = page.locator('.vue-dadata__suggestions');
    await expect(suggestions).toBeVisible();

    // Шаг 5: Проверить, что в списке подсказок есть элементы
    const suggestionItems = suggestions.locator(
      '.vue-dadata__suggestions-item'
    );
    await expect(suggestionItems.first()).toBeVisible();
    const count = await suggestionItems.count();
    expect(count).toBeGreaterThan(0);

    // Шаг 6: Проверить, что каждая подсказка содержит введённые буквы "Мо"
    for (let i = 0; i < count; i++) {
      // ОР: Система отображает подсказку, содержащую "мо" (без учета регистра)
      await expect(suggestionItems.nth(i)).toContainText(/мо/i);
    }
  });
});

