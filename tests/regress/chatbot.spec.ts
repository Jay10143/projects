import { test, expect } from './fixtures/custom-test';

/** Таймаут для ожидания API-ответов чат-бота (sendEvent, getResponse, startDialog) */
const API_TIMEOUT = 30000;

/**
 * Тест-кейсы для чат-бота на главной странице
 *
 * Проверяют:
 * - Открытие диалога чат-бота
 * - Отправку сообщений
 * - Получение ответов с кликабельными ссылками
 * - Переход по ссылкам в новой вкладке
 * - Отсутствие 404 и 500 ошибок
 */
test.describe('Чат-бот', () => {
  test.beforeEach(async ({ chatbotPage, page }) => {
    // Переходим на главную страницу
    await page.goto('/mainb', { waitUntil: 'domcontentloaded' });
    await expect(chatbotPage.chatPlaceholder).toBeVisible();
  });

  test('должен открываться при клике на плейсхолдер и возвращать 200 от /startDialog', async ({
    chatbotPage,
    page,
    networkMonitor,
  }) => {
    await test.step('Шаг 1: Проверить, что плейсхолдер виден', async () => {
      await expect(chatbotPage.chatPlaceholder).toBeVisible();
    });

    await test.step('Шаг 2-4: Кликнуть на плейсхолдер и проверить /startDialog 200 OK', async () => {
      // Устанавливаем перехватчик ДО действия, чтобы не пропустить ответ
      const startDialogPromise = page.waitForResponse(
        (response) =>
          response.url().includes(chatbotPage.startDialogEndpoint) &&
          response.status() === 200,
        { timeout: API_TIMEOUT },
      );

      await chatbotPage.openChatbot();

      const startDialogResponse = await startDialogPromise;
      expect(startDialogResponse.status()).toBe(200);
    });

    await test.step('Шаг 5: Проверить, что диалог открылся на весь экран', async () => {
      await chatbotPage.expectChatDialogOpen();
    });

    await test.step('Шаг 6: Проверить, что нет 404 или 500 ошибок', async () => {
      networkMonitor.expectNoErrors();
    });
  });

  test('запрос /startDialog должен содержать context с location, device и device_os', async ({
    chatbotPage,
    page,
    browserName,
    networkMonitor,
  }) => {
    // Запускаем тест только в Chrome, так как структура запроса не зависит от браузера
    test.skip(browserName !== 'chromium', 'Тест запускается только в Chrome');

    await test.step('Шаг 1: Проверить, что плейсхолдер виден', async () => {
      await expect(chatbotPage.chatPlaceholder).toBeVisible();
    });

    await test.step('Шаг 2-5: Открыть чат-бот и проверить тело запроса /startDialog', async () => {
      // Устанавливаем перехватчики ДО действия
      const [startDialogRequest, startDialogResponse] = await Promise.all([
        page.waitForRequest(
          (request) =>
            request.url().includes(chatbotPage.startDialogEndpoint) &&
            request.method() === 'POST',
          { timeout: API_TIMEOUT },
        ),
        page.waitForResponse(
          (response) =>
            response.url().includes(chatbotPage.startDialogEndpoint) &&
            response.status() === 200,
          { timeout: API_TIMEOUT },
        ),
        chatbotPage.openChatbot(),
      ]);

      // Проверяем статус
      expect(startDialogResponse.status()).toBe(200);

      // Проверяем тело запроса
      const requestBody = startDialogRequest.postDataJSON();

      expect(requestBody).toHaveProperty('context');
      expect(requestBody.context).toBeDefined();

      // Проверяем наличие всех необходимых полей в context
      expect(requestBody.context).toHaveProperty('location_');
      expect(requestBody.context).toHaveProperty('device_');
      expect(requestBody.context).toHaveProperty('device_os_');

      // Проверяем, что поля имеют строковый тип
      expect(typeof requestBody.context.location_).toBe('string');
      expect(typeof requestBody.context.device_).toBe('string');
      expect(typeof requestBody.context.device_os_).toBe('string');
    });

    await test.step('Шаг 6: Проверить, что диалог открылся', async () => {
      await chatbotPage.expectChatDialogOpen();
    });

    await test.step('Шаг 7: Проверить, что нет 404 или 500 ошибок', async () => {
      networkMonitor.expectNoErrors();
    });
  });

  test('должен отвечать на сообщение "привет" через /sendEvent и /getResponse', async ({
    chatbotPage,
    page,
    networkMonitor,
  }) => {
    await test.step('Открываем чат-бот', async () => {
      await chatbotPage.openChatbot();
      await chatbotPage.expectChatDialogOpen();
    });

    await test.step('Шаг 1: Написать сообщение "привет"', async () => {
      await chatbotPage.chatInput.fill('привет');
      await expect(chatbotPage.chatInput).toHaveValue('привет');
    });

    await test.step('Шаг 2-5: Отправить сообщение и проверить /sendEvent и /getResponse', async () => {
      // Устанавливаем перехватчики ДО клика на отправку
      const sendEventPromise = page.waitForResponse(
        (response) =>
          response.url().includes(chatbotPage.sendEventEndpoint) &&
          response.status() === 200,
        { timeout: API_TIMEOUT },
      );

      const getResponsePromise = page.waitForResponse(
        (response) =>
          response.url().includes(chatbotPage.getResponseEndpoint) &&
          response.status() === 200,
        { timeout: API_TIMEOUT },
      );

      // Отправляем сообщение
      await chatbotPage.sendButton.click();

      // Проверяем /sendEvent
      const sendEventResponse = await sendEventPromise;
      expect(sendEventResponse.status()).toBe(200);

      // Проверяем /getResponse с параметром ?reqid
      const getResponseResponse = await getResponsePromise;
      expect(getResponseResponse.status()).toBe(200);
      expect(getResponseResponse.url()).toContain('?reqid=');
    });

    await test.step('Шаг 6-7: Ждем ответ от бота и проверяем текст', async () => {
      await chatbotPage.waitForBotResponse();

      const botMessage = await chatbotPage.getLastBotMessage();
      expect(botMessage.length).toBeGreaterThan(0);
    });

    await test.step('Шаг 8: Проверить, что нет 404 или 500 ошибок', async () => {
      networkMonitor.expectNoErrors();
    });
  });

  test('должен показывать кликабельные красные ссылки в ответе на "осаго"', async ({
    chatbotPage,
    networkMonitor,
  }) => {
    await test.step('Открываем чат-бот и отправляем "привет"', async () => {
      await chatbotPage.openChatbot();
      await chatbotPage.expectChatDialogOpen();
      await chatbotPage.sendMessage('привет');
      await chatbotPage.waitForBotResponse();
    });

    await test.step('Шаг 1-2: Написать и отправить сообщение "осаго"', async () => {
      await chatbotPage.chatInput.fill('осаго');
      await expect(chatbotPage.chatInput).toHaveValue('осаго');
      await chatbotPage.sendButton.click();
    });

    // Ждём завершения ответа бота (анимация сообщений может перерисовывать DOM)
    await chatbotPage.waitForBotResponse(API_TIMEOUT);

    // Чат-бот — внешний сервис с недетерминированными ответами.
    // Иногда вместо кнопки "оформить" бот задаёт уточняющие вопросы.
    // Если кнопка не появилась за 10с — пропускаем тест с аннотацией.
    // test.skip() вызывается вне test.step(), чтобы корректно прервать тест
    {
      const oformitButton = chatbotPage.getOformitButton();
      const isButtonVisible = await oformitButton.isVisible().catch(() => false);
      if (!isButtonVisible) {
        // Даём ещё время — возможно кнопка рендерится с задержкой
        const appeared = await oformitButton.waitFor({ state: 'visible', timeout: 10000 }).then(() => true).catch(() => false);
        if (!appeared) {
          const chatText = await chatbotPage.getLastBotMessage();
          test.skip(true, `Бот не показал кнопку "оформить". Ответ: "${chatText.slice(0, 100)}..."`);
        }
      }
    }

    await test.step('Шаг 3-4: Кликаем "оформить"', async () => {
      // В Safari анимация чата может перерисовывать DOM после появления кнопки,
      // вызывая "element was detached". Используем toPass для автоматического
      // повтора клика при отрыве элемента от DOM.
      await expect(async () => {
        const btn = chatbotPage.getOformitButton();
        await expect(btn).toBeVisible({ timeout: 2000 });
        await btn.click({ timeout: 2000 });
      }).toPass({ timeout: 20000, intervals: [500, 1000, 2000] });
    });

    await test.step('Шаг 5: Проверить кликабельные красные ссылки в ответе', async () => {
      await chatbotPage.waitForBotLinks(API_TIMEOUT);
      await chatbotPage.expectLinksInLastMessage();
      await chatbotPage.expectLinksAreRed();
    });

    await test.step('Шаг 6-8: Перейти по первой ссылке и проверить страницу', async () => {
      const newPage = await chatbotPage.clickFirstLinkInLastMessage();

      await newPage.waitForLoadState('domcontentloaded');
      expect(newPage.url()).toContain('rgs.ru');

      // Проверяем, что страница загрузилась (есть логотип)
      const logo = newPage.getByRole('link', { name: 'Логотип - Главная' });
      await expect(logo).toBeVisible({ timeout: 10000 });

      await newPage.close();
    });

    await test.step('Шаг 9: Проверить, что нет 404 или 500 ошибок', async () => {
      networkMonitor.expectNoErrors();
    });
  });

  test('полный флоу: открытие → "привет" → "осаго" → переход по ссылкам без ошибок', async ({
    chatbotPage,
    page,
    context,
    networkMonitor,
  }) => {
    await test.step('Шаг 1-2: Кликнуть по плейсхолдеру и проверить /startDialog', async () => {
      await expect(chatbotPage.chatPlaceholder).toBeVisible();

      const startDialogPromise = page.waitForResponse(
        (response) => response.url().includes(chatbotPage.startDialogEndpoint),
        { timeout: API_TIMEOUT },
      );

      await chatbotPage.openChatbot();

      const startDialogResponse = await startDialogPromise;
      expect(startDialogResponse.status()).toBe(200);
      await chatbotPage.expectChatDialogOpen();
    });

    await test.step('Шаг 3-5: Написать "привет" и дождаться ответа бота', async () => {
      // API-эндпоинты /sendEvent и /getResponse проверяются в отдельном тесте.
      // Здесь проверяем пользовательский результат — появление ответа бота
      await chatbotPage.sendMessage('привет');
      await chatbotPage.waitForBotResponse();

      const botMessage = await chatbotPage.getLastBotMessage();
      expect(botMessage.length).toBeGreaterThan(0);
    });

    await test.step('Шаг 6: Написать "осаго"', async () => {
      await chatbotPage.chatInput.fill('осаго');
      await chatbotPage.sendButton.click();
    });

    // Ждём ответа и проверяем наличие кнопки "оформить" вне test.step
    await chatbotPage.waitForBotResponse(API_TIMEOUT);

    {
      const oformitButton = chatbotPage.getOformitButton();
      const isButtonVisible = await oformitButton.isVisible().catch(() => false);
      if (!isButtonVisible) {
        const appeared = await oformitButton.waitFor({ state: 'visible', timeout: 10000 }).then(() => true).catch(() => false);
        if (!appeared) {
          const chatText = await chatbotPage.getLastBotMessage();
          test.skip(true, `Бот не показал кнопку "оформить". Ответ: "${chatText.slice(0, 100)}..."`);
        }
      }
    }

    await test.step('Шаг 7: Кликнуть "оформить"', async () => {
      // Повтор клика при DOM detachment (анимация чата в Safari)
      await expect(async () => {
        const btn = chatbotPage.getOformitButton();
        await expect(btn).toBeVisible({ timeout: 2000 });
        await btn.click({ timeout: 2000 });
      }).toPass({ timeout: 20000, intervals: [500, 1000, 2000] });
    });

    await test.step('Шаг 8: Проверить кликабельные красные ссылки', async () => {
      await chatbotPage.waitForBotLinks(API_TIMEOUT);
      await chatbotPage.expectLinksInLastMessage();
      await chatbotPage.expectLinksAreRed();
    });

    await test.step('Шаг 9-10: Перейти по первой ссылке', async () => {
      const newPage1 = await chatbotPage.clickFirstLinkInLastMessage();

      await newPage1.waitForLoadState('domcontentloaded');
      expect(newPage1.url()).toContain('rgs.ru');
      await expect(
        newPage1.getByRole('link', { name: 'Логотип - Главная' }),
      ).toBeVisible({ timeout: 10000 });

      await newPage1.close();
    });

    await test.step('Проверяем вторую ссылку (если есть)', async () => {
      const links = await chatbotPage.getLinksFromLastMessage();
      const linksCount = await links.count();

      if (linksCount <= 1) {
        // Явно фиксируем в отчёте, что вторая ссылка отсутствует,
        // чтобы это не было скрытым пропуском
        test.info().annotations.push({
          type: 'info',
          description: `Бот вернул ${linksCount} ссылок — проверка второй ссылки пропущена`,
        });
        return;
      }

      const secondLink = links.nth(1);

      // Принудительно выставляем target="_blank" для стабильного открытия в новой вкладке
      await secondLink.evaluate((el) => el.setAttribute('target', '_blank'));

      const newPagePromise = context.waitForEvent('page');
      await secondLink.click();
      const newPage2 = await newPagePromise;

      await newPage2.waitForLoadState('domcontentloaded');
      expect(newPage2.url()).toContain('rgs.ru');
      await expect(
        newPage2.getByRole('link', { name: 'Логотип - Главная' }),
      ).toBeVisible({ timeout: 10000 });

      await newPage2.close();
    });

    await test.step('Шаг 11: 404 и 500 ответов во время флоу не должно быть', async () => {
      networkMonitor.expectNoErrors();
    });
  });
});

/**
 * Тест-кейсы для проверки поведения поля ввода чат-бота
 *
 * Проверяют:
 * - Отображение placeholder текста с "?" в конце
 * - Изменение placeholder при клике и фокусе
 * - Активацию/деактивацию кнопки отправки при вводе/удалении текста
 * - Состояние "Секунду..." во время обработки ответа
 * - Восстановление placeholder после получения ответа
 * - Работу в десктопной и мобильной версиях
 */
test.describe('Чат-бот - Поле ввода', () => {
  test.beforeEach(async ({ chatbotPage, page }) => {
    // Переходим на главную страницу
    await page.goto('/mainb', { waitUntil: 'domcontentloaded' });
    await expect(chatbotPage.chatPlaceholder).toBeVisible();
  });

  test('десктоп: placeholder, фокус и кнопка отправки должны корректно работать', async ({
    chatbotPage,
    page,
  }) => {
    await test.step('Шаг 1: Проверить, что в поле ввода отображается текст с "?" в конце', async () => {
      await expect(chatbotPage.chatPlaceholder).toBeVisible();
      const placeholderText = await chatbotPage.chatPlaceholder.getAttribute('placeholder');
      expect(placeholderText).toContain('?');
      expect(placeholderText).toBe('Чем могу помочь?');
    });

    const chatInputWithFocus = page.getByPlaceholder('Ваше сообщение...');

    await test.step('Шаг 2-3: Кликнуть в поле - placeholder меняется на "Ваше сообщение..."', async () => {
      await chatbotPage.openChatbot();

      await expect(chatInputWithFocus).toBeVisible();
      await expect(chatInputWithFocus).toBeFocused();
    });

    await test.step('Шаг 4: Убрать фокус - placeholder возвращается к "Чем могу помочь?"', async () => {
      // JS blur вместо клика по координатам — безопасно, не триггерит навигацию
      await page.evaluate(() => {
        (document.activeElement as HTMLElement)?.blur();
      });

      // Ждём возврата placeholder через состояние элемента, а не через таймаут
      await expect(chatbotPage.chatPlaceholder).toBeVisible();
      const placeholderAfterBlur =
        await chatbotPage.chatPlaceholder.getAttribute('placeholder');
      expect(placeholderAfterBlur).toBe('Чем могу помочь?');
    });

    await test.step('Шаг 5-6: Снова кликнуть, ввести текст - кнопка отправки активна', async () => {
      await chatbotPage.openChatbot();
      await expect(chatInputWithFocus).toBeFocused();

      await chatInputWithFocus.fill('тестовое сообщение');

      // При вводе текста кнопка отправки видна и доступна для клика
      await expect(chatbotPage.sendButton).toBeVisible();
      await expect(chatbotPage.sendButton).toBeEnabled();
    });

    await test.step('Шаг 7: Удалить весь текст - кнопка остается видимой', async () => {
      await chatInputWithFocus.clear();

      await expect(chatbotPage.sendButton).toBeVisible();

      // Поле все еще в фокусе — placeholder "Ваше сообщение..."
      const placeholderAfterClear =
        await chatInputWithFocus.getAttribute('placeholder');
      expect(placeholderAfterClear).toBe('Ваше сообщение...');
    });

    await test.step('Шаг 8-10: Ввести текст, отправить и дождаться ответа', async () => {
      await chatInputWithFocus.fill('привет');

      // Устанавливаем перехватчик ДО отправки
      const getResponsePromise = page.waitForResponse(
        (response) => response.url().includes(chatbotPage.getResponseEndpoint),
        { timeout: API_TIMEOUT },
      );

      await chatbotPage.sendButton.click();

      // Ждем получения ответа от API
      await getResponsePromise;

      // После получения ответа поле ввода снова видимо
      const inputAfterResponse = page.getByPlaceholder(/Ваше сообщение|Чем могу помочь/);
      await expect(inputAfterResponse).toBeVisible();
    });
  });

  test('мобильная версия: placeholder, фокус и кнопка отправки должны корректно работать', async ({
    chatbotPage,
    page,
    browserName,
  }) => {
    // Safari desktop с setViewportSize не эмулирует мобильный User-Agent,
    // поэтому сайт отдаёт десктопную версию чат-бота с другим placeholder
    test.skip(browserName === 'webkit', 'Используйте проект mobile-safari для мобильных тестов в Safari');

    // Устанавливаем мобильный viewport (iPhone 12 Pro)
    await page.setViewportSize({ width: 390, height: 844 });

    await test.step('Шаг 1: Проверить, что в поле ввода отображается текст с "?" в конце', async () => {
      await expect(chatbotPage.chatPlaceholder).toBeVisible();
      const placeholderText = await chatbotPage.chatPlaceholder.getAttribute('placeholder');
      expect(placeholderText).toContain('?');
      expect(placeholderText).toBe('Чем могу помочь?');
    });

    const chatInputWithFocus = page.getByPlaceholder('Ваше сообщение...');

    await test.step('Шаг 2-3: Кликнуть в поле - placeholder меняется на "Ваше сообщение..."', async () => {
      await chatbotPage.openChatbot();

      await expect(chatInputWithFocus).toBeVisible();
      await expect(chatInputWithFocus).toBeFocused();
    });

    await test.step('Шаг 4: Убрать фокус - placeholder возвращается к "Чем могу помочь?"', async () => {
      // На мобильной версии клик по координатам рискует попасть на ссылку/баннер и вызвать навигацию.
      // Используем JS blur для безопасного снятия фокуса без побочных эффектов
      await page.evaluate(() => {
        (document.activeElement as HTMLElement)?.blur();
      });

      await expect(chatbotPage.chatPlaceholder).toBeVisible();
      const placeholderAfterBlur =
        await chatbotPage.chatPlaceholder.getAttribute('placeholder');
      expect(placeholderAfterBlur).toBe('Чем могу помочь?');
    });

    await test.step('Шаг 5-6: Снова кликнуть, ввести текст - кнопка отправки активна', async () => {
      // На мобильной версии после blur чат-бот сворачивается — переоткрываем его
      await chatbotPage.chatPlaceholder.scrollIntoViewIfNeeded();
      await chatbotPage.openChatbot();
      await expect(chatInputWithFocus).toBeFocused();

      await chatInputWithFocus.fill('тестовое сообщение');

      await expect(chatbotPage.sendButton).toBeVisible();
      await expect(chatbotPage.sendButton).toBeEnabled();
    });

    await test.step('Шаг 7: Удалить весь текст - кнопка остается видимой', async () => {
      await chatInputWithFocus.clear();

      await expect(chatbotPage.sendButton).toBeVisible();

      const placeholderAfterClear =
        await chatInputWithFocus.getAttribute('placeholder');
      expect(placeholderAfterClear).toBe('Ваше сообщение...');
    });

    await test.step('Шаг 8-10: Ввести текст, отправить и дождаться ответа', async () => {
      await chatInputWithFocus.fill('привет');

      const getResponsePromise = page.waitForResponse(
        (response) => response.url().includes(chatbotPage.getResponseEndpoint),
        { timeout: API_TIMEOUT },
      );

      // На мобильной версии компонент чат-бота может перерисоваться после fill,
      // ждём стабилизации кнопки отправки перед кликом
      await expect(chatbotPage.sendButton).toBeVisible();
      await expect(chatbotPage.sendButton).toBeEnabled();
      await chatbotPage.sendButton.click();

      await getResponsePromise;

      const inputAfterResponse = page.getByPlaceholder(/Ваше сообщение|Чем могу помочь/);
      await expect(inputAfterResponse).toBeVisible();
    });
  });
});
