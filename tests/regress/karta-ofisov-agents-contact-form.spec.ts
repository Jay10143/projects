import { test, expect } from './fixtures/custom-test';

/**
 * Карта офисов — таб "Агенты" — форма "Написать" — валидация обязательных полей
 *
 * Тест-кейс:
 * 1) Перейти по ссылке https://www.rgs.ru/karta-ofisov
 * 2) Выбрать таб "Агенты"
 * 3) В поле "Ваш регион" ввести "Шахты"
 * 4) Выбрать первое значение из выпадающего списка
 * 5) Кликнуть по карточке агента «Ольга Решетникова»
 * 6) Кликнуть по кнопке "Написать"
 * 7) Кликнуть "Отправить" — отображаются сообщения об обязательном заполнении
 * 8) Кликнуть "Назад" — форма скрылась, отображается карточка агента с активным табом "Агенты"
 */
test.describe('Карта офисов - Агенты', () => {
  test('форма "Написать" должна показывать ошибки валидации при пустой отправке', async ({ page }) => {
    // Step 1: Перейти по ссылке https://www.rgs.ru/karta-ofisov
    await test.step('Открыть страницу карты офисов', async () => {
      await page.goto('https://www.rgs.ru/karta-ofisov');
      await page.waitForLoadState('domcontentloaded');
      await expect(page.getByRole('textbox', { name: 'Ваш регион' })).toBeVisible();
    });

    // Step 2: Выбрать таб "Агенты"
    await test.step('Переключиться на таб "Агенты"', async () => {
      // Таб-меню на стартовом экране карты: .types > .action (Все/Офисы/Агенты)
      const agentsTab = page.locator('.types .action').filter({ hasText: 'Агенты' }).first();
      await expect(agentsTab).toBeVisible();
      await agentsTab.click();
      await expect(page).toHaveURL(/\/karta-ofisov\/?\?type=agents/);
      await expect(page.locator('.types .action.active')).toHaveText('Агенты');
      await expect(page.getByRole('textbox', { name: 'Ваш регион' })).toBeVisible();
    });

    const regionInput = page.getByRole('textbox', { name: 'Ваш регион' });

    // Step 3: В поле "Ваш регион" ввести "Шахты"
    await test.step('Ввести "Шахты" в поле "Ваш регион"', async () => {
      await regionInput.fill('Шахты');
      // Выпадающий список появляется только у активного поля
      await expect(page.locator('.top .list .item').first()).toBeVisible();
    });

    // Step 4: Выбрать первое значение из выпадающего списка
    await test.step('Выбрать первое значение из выпадающего списка регионов', async () => {
      const firstSuggestion = page.locator('.top .list .item').first();
      await expect(firstSuggestion).toBeVisible();
      await firstSuggestion.click();
    });

    // Step 5: Кликнуть по карточке агента "Ольга Решетникова"
    const selectedAgentName = 'Ольга Решетникова';
    await test.step('Открыть карточку агента "Ольга Решетникова"', async () => {
      const agentCard = page.getByRole('link', { name: selectedAgentName });
      await expect(agentCard).toBeVisible();
      await agentCard.click();
      await expect(page.getByRole('button', { name: 'Написать' })).toBeVisible();
      await expect(page.getByText(selectedAgentName, { exact: false })).toBeVisible();
    });

    // Step 6: Кликнуть по кнопке "Написать"
    await test.step('Открыть форму "Написать"', async () => {
      await page.getByRole('button', { name: 'Написать' }).click();
      await expect(page.getByRole('button', { name: 'Отправить' })).toBeVisible();
    });

    // Step 7: Кликнуть "Отправить" — отображаются сообщения об обязательном заполнении
    await test.step('Отправить пустую форму и проверить сообщения об обязательном заполнении', async () => {
      await page.getByRole('button', { name: 'Отправить' }).click();

      // ОР: Отображаются сообщения об обязательном заполнении
      await expect(page.getByText('Поле обязательно').first()).toBeVisible();
      await expect(page.getByText('Заполните одно из полей: E-mail, телефон').first()).toBeVisible();
    });

    // Step 8: Кликнуть "Назад" — форма скрылась, отображается карточка агента с активным табом "Агенты"
    await test.step('Закрыть форму по кнопке "Назад" и проверить возврат к карточке агента', async () => {
      await page.getByText('Назад', { exact: true }).click();

      // ОР: форма скрылась
      await expect(page.getByRole('button', { name: 'Отправить' })).toBeHidden();

      // ОР: отображается карточка агента
      await expect(page.getByRole('button', { name: 'Написать' })).toBeVisible();
      await expect(page.getByText(selectedAgentName, { exact: false })).toBeVisible();

      // ОР: активный таб "Агенты" (как минимум сохраняется тип карты в URL)
      await expect(page).toHaveURL(/\/karta-ofisov\/?\?type=agents/);
    });
  });

  test('кнопка "Построить маршрут" должна открывать Яндекс.Карты с адресом агента', async ({ page }) => {
    // Step 1: Перейти по ссылке https://www.rgs.ru/karta-ofisov
    await test.step('Открыть страницу карты офисов', async () => {
      await page.goto('https://www.rgs.ru/karta-ofisov');
      await page.waitForLoadState('domcontentloaded');
      await expect(page.getByRole('textbox', { name: 'Ваш регион' })).toBeVisible();
    });

    // Step 2: Выбрать таб "Агенты"
    await test.step('Переключиться на таб "Агенты"', async () => {
      const agentsTab = page.locator('.types .action').filter({ hasText: 'Агенты' }).first();
      await expect(agentsTab).toBeVisible();
      await agentsTab.click();
      await expect(page).toHaveURL(/\/karta-ofisov\/?\?type=agents/);
      await expect(page.locator('.types .action.active')).toHaveText('Агенты');
      await expect(page.getByRole('textbox', { name: 'Ваш регион' })).toBeVisible();
    });

    // Step 3: В поле "Ваш регион" ввести "Шахты"
    await test.step('Ввести "Шахты" в поле "Ваш регион"', async () => {
      await page.getByRole('textbox', { name: 'Ваш регион' }).fill('Шахты');
      await expect(page.locator('.top .list .item').first()).toBeVisible();
    });

    // Step 4: Выбрать первое значение из выпадающего списка
    await test.step('Выбрать первое значение из выпадающего списка регионов', async () => {
      await page.locator('.top .list .item').first().click();
    });

    // Step 5: Кликнуть по карточке агента
    let destinationValuePattern: RegExp | null = null;
    await test.step('Открыть карточку первого агента', async () => {
      const firstAgentCard = page.locator('a.card').first();
      await expect(firstAgentCard).toBeVisible();
      await firstAgentCard.click();
      await expect(page.getByRole('link', { name: 'Построить маршрут' })).toBeVisible();

      // Сохраняем адрес агента и строим шаблон для проверки в Яндекс.Картах (улица + дом)
      const addressValue = page
        .getByText('Адрес', { exact: true })
        .first()
        .locator('xpath=following-sibling::*[1]');
      const agentAddress = ((await addressValue.textContent()) || '').trim();
      expect(agentAddress).not.toEqual('');

      const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const streetHouseMatch = agentAddress.match(
        /(ул\.?|улица|пр-кт|проспект|пл\.?|площадь|пер\.?|переулок)\s*([^,]+?)\s*(?:д\.?|дом)?\s*([0-9]+)/i
      );

      if (streetHouseMatch) {
        const street = streetHouseMatch[2].trim();
        const house = streetHouseMatch[3];
        destinationValuePattern = new RegExp(`(?=.*${escapeRegExp(street)})(?=.*${house})`, 'i');
      } else {
        // Фолбэк: если формат адреса изменится — проверяем, что поле назначения заполнено
        destinationValuePattern = /.+/;
      }
    });

    // Step 6: Кликнуть "Построить маршрут"
    await test.step('Кликнуть "Построить маршрут" и открыть карту в новой вкладке', async () => {
      // ОР (часть 1): ссылка ведёт на Яндекс.Карты и содержит параметры маршрута
      const routeLink = page.getByRole('link', { name: 'Построить маршрут' });
      const href = await routeLink.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href || '').toMatch(/yandex\.ru\/maps/);
      expect(href || '').toMatch(/rtext=/);

      const [mapPage] = await Promise.all([
        page.waitForEvent('popup'),
        routeLink.click(),
      ]);

      await mapPage.waitForLoadState('domcontentloaded');

      // ОР (часть 2): в новой вкладке открывается карта с предзаполненным адресом агента
      await expect(mapPage).toHaveURL(/yandex\.ru\/maps/);
      await expect(mapPage.getByRole('heading', { name: 'Маршруты' })).toBeVisible({ timeout: 20000 });

      const destination = mapPage.getByRole('textbox', { name: 'Куда', exact: true });
      await expect(destination).toHaveValue(destinationValuePattern || /.+/, { timeout: 30000 });

      await mapPage.close();
    });
  });
});

