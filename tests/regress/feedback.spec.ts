import { test, expect } from '@playwright/test';

/**
 * Тест-кейсы для страницы "Обратная связь"
 *
 * Проверяют:
 * - Переход по ссылке "согласие" (в новой вкладке)
 * - Переключение чекбокса согласия (checked/unchecked)
 * - (Опционально) скриншотное тестирование состояния чекбокса
 */
test.describe('Обратная связь', () => {
  test('ссылка "согласие" должна открываться в новой вкладке, чекбокс должен переключаться', async ({
    page,
    context,
    browserName,
  }) => {
    // Шаг 1: Открыть страницу /feedback
    await page.goto('/feedback');
    await page.waitForLoadState('domcontentloaded');

    // Шаг 2: Проскролить страницу до заголовка "Согласие"
    const consentHeading = page.getByRole('heading', {
      name: 'Согласие',
      level: 4,
    });
    await expect(consentHeading).toBeVisible();
    await consentHeading.scrollIntoViewIfNeeded();

    // Шаг 3: В тексте чекбокса кликнуть по слову "согласие"
    const consentSection = consentHeading.locator('..');
    const consentLink = consentSection.getByRole('link', { name: /согласи/i });

    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      consentLink.click(),
    ]);

    // ОР: В новой вкладке открывается ссылка https://www.rgs.ru/docs/soglasie-feedback
    await newPage.waitForLoadState('domcontentloaded');
    await expect(newPage).toHaveURL('https://www.rgs.ru/docs/soglasie-feedback');

    // Шаг 4: Вернуться на страницу /feedback
    await newPage.close();
    await page.bringToFront();
    await expect(page).toHaveURL(/\/feedback/);

    // Шаг 5: Кликнуть в поле для проставления чекбокса
    const consentCheckbox = page.locator(
      'input#feedbackAgreePrivacyData[type="checkbox"]'
    );
    await expect(consentCheckbox).toHaveCount(1);

    // (Опционально) Скриншотное тестирование состояния чекбокса (до клика)
    const consentCheckboxLabel = page.locator(
      'label.checkbox.checkbox-border[for="feedbackAgreePrivacyData"]'
    );
    await expect(consentCheckboxLabel).toBeVisible();
    await consentCheckboxLabel.scrollIntoViewIfNeeded();
    if (browserName === 'chromium') {
      await expect(consentCheckboxLabel).toHaveScreenshot(
        'feedback-consent-checkbox-unchecked.png'
      );
    }

    // Кликаем по самому "окну" чекбокса (левый верхний угол label),
    // чтобы не попасть на ссылку внутри текста
    await consentCheckboxLabel.click({ position: { x: 10, y: 10 } });

    // ОР: Проставляется галочка в чекбоксе
    await expect(consentCheckbox).toBeChecked();

    // (Опционально) Скриншотное тестирование состояния чекбокса (после клика)
    if (browserName === 'chromium') {
      await expect(consentCheckboxLabel).toHaveScreenshot(
        'feedback-consent-checkbox-checked.png'
      );
    }

    // Шаг 6: Повторно кликнуть в окне чекбокса
    await consentCheckboxLabel.click({ position: { x: 10, y: 10 } });

    // ОР: Галочка в чекбоксе убрана
    await expect(consentCheckbox).not.toBeChecked();
  });

  test('поле "Дата рождения" должно открывать календарь только по клику на иконку', async ({
    page,
  }) => {
    // Шаг 1: Открыть страницу /feedback
    await page.goto('/feedback');
    await page.waitForLoadState('domcontentloaded');

    // Шаг 2: Найти поле "Дата рождения"
    const birthDateContainer = page.locator('.input-container', {
      has: page.getByText('Дата рождения', { exact: true }),
    });
    await expect(birthDateContainer).toBeVisible();
    await birthDateContainer.scrollIntoViewIfNeeded();

    const datepickerPopup = page.locator('.mx-datepicker-popup');

    // Шаг 3: Убедиться, что календарь не отображается по умолчанию
    await expect(datepickerPopup).toHaveCount(0);

    // Шаг 4: Кликнуть по плейсхолдеру/лейблу "Дата рождения"
    const birthDateLabel = birthDateContainer.getByText('Дата рождения', { exact: true });
    await birthDateLabel.click();

    // ОР: Календарь (datepicker) не появляется
    await expect(datepickerPopup).toHaveCount(0);

    // Шаг 5: Кликнуть по иконке календаря (справа от поля)
    const calendarIcon = birthDateContainer.locator('.input-append').first();
    await expect(calendarIcon).toBeVisible();
    await calendarIcon.click();

    // ОР: Отображается попап календаря
    await expect(datepickerPopup).toBeVisible();
    await expect(page.locator('.mx-calendar')).toBeVisible();
  });

  test('баннер "Продление договора" для Ипотеки должен открываться в новой вкладке и закрываться', async ({
    page,
    context,
    browserName,
  }) => {
    // Шаг 1: Открыть страницу /feedback
    await page.goto('/feedback');
    await page.waitForLoadState('domcontentloaded');

    const selectFromDropdown = async (labelText: string, optionText: string) => {
      const container = page.locator('.input-container', {
        has: page.getByText(labelText, { exact: true }),
      });
      await expect(container.first()).toBeVisible();

      const control = container.first().locator('.multiselect').first();
      await expect(control).toBeVisible();
      await control.click();

      // Dropdown рисуется как список без ссылок (в отличие от футера)
      const dropdownList = page.locator('css=ul:visible:not(:has(a))');
      await expect(dropdownList.first()).toBeVisible();

      const option = dropdownList
        .first()
        .locator(`li:has-text("${optionText}")`)
        .first();
      await expect(option).toBeVisible();
      await option.click();
    };

    // Шаг 2: Выбрать "Причина обращения" = "Полис страхования"
    await selectFromDropdown('Причина обращения', 'Полис страхования');

    // Шаг 3: Выбрать "Вид страхования" = "Ипотека"
    await selectFromDropdown('Вид страхования', 'Ипотека');

    // Шаг 4: Выбрать "С чем возникли проблемы" = "Продление договора"
    await selectFromDropdown('С чем возникли проблемы', 'Продление договора');

    // ОР: Отображается баннер с кнопкой "Перейти"
    const banner = page.locator(
      '.prolong.content-banner.content-banner--custom.can-hide'
    );
    await expect(banner).toBeVisible();

    // (Опционально) Скриншотное тестирование баннера
    if (browserName === 'chromium') {
      await expect(banner).toHaveScreenshot('feedback-prolong-banner-open.png');
    }

    // Шаг 5: По клику в баннере на "Перейти" открывается ссылка в новой вкладке
    const bannerLink = banner.locator(
      'a[href="https://www.rgs.ru/landing/prodlenie-polisa#ipoteka"][target="_blank"]'
    );
    await expect(bannerLink).toBeVisible();

    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      bannerLink.click(),
    ]);

    // ОР: Открывается ссылка https://www.rgs.ru/landing/prodlenie-polisa#ipoteka
    await newPage.waitForLoadState('domcontentloaded');
    await expect(newPage).toHaveURL(
      'https://www.rgs.ru/landing/prodlenie-polisa#ipoteka'
    );
    await newPage.close();
    await page.bringToFront();

    // Шаг 6: По клику на крестик (SVG-иконка) в баннере баннер закрывается
    const closeIcon = banner.locator('.close').first();
    await expect(closeIcon).toBeVisible();
    await closeIcon.click();

    // ОР: Баннер закрыт (не отображается)
    await expect(banner).toBeHidden();

    // (Опционально) Скриншотное тестирование после закрытия
    if (browserName === 'chromium') {
      const topicBlock = page.locator('form.feedback-form .content-inputs').first();
      await expect(topicBlock).toBeVisible();
      await expect(topicBlock).toHaveScreenshot(
        'feedback-prolong-banner-closed.png'
      );
    }
  });

  test('баннер "Продление договора" для Другого полиса должен открываться в новой вкладке и закрываться', async ({
    page,
    context,
    browserName,
  }) => {
    // Шаг 1: Открыть страницу /feedback
    await page.goto('/feedback');
    await page.waitForLoadState('domcontentloaded');

    const selectFromDropdown = async (labelText: string, optionText: string) => {
      const container = page.locator('.input-container', {
        has: page.getByText(labelText, { exact: true }),
      });
      await expect(container.first()).toBeVisible();

      const control = container.first().locator('.multiselect').first();
      await expect(control).toBeVisible();
      await control.click();

      // Dropdown рисуется как список без ссылок (в отличие от футера)
      const dropdownList = page.locator('css=ul:visible:not(:has(a))');
      await expect(dropdownList.first()).toBeVisible();

      const option = dropdownList
        .first()
        .locator(`li:has-text("${optionText}")`)
        .first();
      await expect(option).toBeVisible();
      await option.click();
    };

    // Шаг 2: Выбрать "Причина обращения" = "Полис страхования"
    await selectFromDropdown('Причина обращения', 'Полис страхования');

    // Шаг 3: Выбрать "Вид страхования" = "Другой (полис)"
    await selectFromDropdown('Вид страхования', 'Другой (полис)');

    // Шаг 4: Выбрать "С чем возникли проблемы" = "Продление договора"
    await selectFromDropdown('С чем возникли проблемы', 'Продление договора');

    // ОР: Отображается баннер с кнопкой "Перейти"
    const banner = page.locator(
      '.prolong.content-banner.content-banner--custom.can-hide'
    );
    await expect(banner).toBeVisible();

    // (Опционально) Скриншотное тестирование баннера
    if (browserName === 'chromium') {
      await expect(banner).toHaveScreenshot(
        'feedback-prolong-banner-open-other-policy.png'
      );
    }

    // Шаг 5: По клику в баннере на "Перейти" открывается ссылка в новой вкладке
    const bannerLink = banner.locator(
      'a[href="https://www.rgs.ru/landing/prodlenie-polisa"][target="_blank"]'
    );
    await expect(bannerLink).toBeVisible();

    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      bannerLink.click(),
    ]);

    // ОР: Открывается ссылка https://www.rgs.ru/landing/prodlenie-polisa
    await newPage.waitForLoadState('domcontentloaded');
    await expect(newPage).toHaveURL('https://www.rgs.ru/landing/prodlenie-polisa');
    await newPage.close();
    await page.bringToFront();

    // Шаг 6: По клику на крестик (SVG-иконка) в баннере баннер закрывается
    const closeIcon = banner.locator('.close').first();
    await expect(closeIcon).toBeVisible();
    await closeIcon.click();

    // ОР: Баннер закрыт (не отображается)
    await expect(banner).toBeHidden();

    // (Опционально) Скриншотное тестирование после закрытия
    if (browserName === 'chromium') {
      const topicBlock = page.locator('form.feedback-form .content-inputs').first();
      await expect(topicBlock).toBeVisible();
      await expect(topicBlock).toHaveScreenshot(
        'feedback-prolong-banner-closed-other-policy.png'
      );
    }
  });

  test('баннер "Расторжение договора" для ОСАГО должен вести в ЛК и FAQ', async ({
    page,
    context,
    browserName,
  }) => {
    // Шаг 1: Открыть страницу /feedback
    await page.goto('/feedback');
    await page.waitForLoadState('domcontentloaded');

    const selectFromDropdown = async (labelText: string, optionText: string) => {
      const container = page.locator('.input-container', {
        has: page.getByText(labelText, { exact: true }),
      });
      await expect(container.first()).toBeVisible({ timeout: 5000 });

      const control = container.first().locator('.multiselect').first();
      await expect(control).toBeVisible({ timeout: 5000 });
      await control.click();
      await page.waitForTimeout(300); // Ожидание анимации открытия dropdown

      // Dropdown рисуется как список без ссылок (в отличие от футера)
      const dropdownList = page.locator('css=ul:visible:not(:has(a))');
      await expect(dropdownList.first()).toBeVisible({ timeout: 5000 });

      const option = dropdownList
        .first()
        .locator(`li:has-text("${optionText}")`)
        .first();
      await option.scrollIntoViewIfNeeded();
      await expect(option).toBeVisible({ timeout: 5000 });
      await option.click();

      // Ожидание закрытия dropdown и стабилизации формы
      await page.waitForTimeout(500);
    };

    // Шаг 2: Выбрать "Причина обращения" = "Полис страхования"
    await selectFromDropdown('Причина обращения', 'Полис страхования');

    // Шаг 3: Выбрать "Вид страхования" = "ОСАГО"
    await selectFromDropdown('Вид страхования', 'ОСАГО');

    // Шаг 4: Выбрать "С чем возникли проблемы" = "Расторжение договора"
    await selectFromDropdown('С чем возникли проблемы', 'Расторжение договора');

    // ОР: Отображается баннер с кнопками "Перейти" и "Подробнее"
    const banner = page.locator('.content-banner.content-banner--custom.can-hide', {
      hasText: 'Расторгнуть договор ОСАГО',
    });
    await expect(banner).toBeVisible({ timeout: 10000 });

    // (Опционально) Скриншотное тестирование баннера
    if (browserName === 'chromium') {
      await expect(banner).toHaveScreenshot('feedback-osago-termination-banner.png');
    }

    // Шаг 5: По клику на "Перейти" в новой вкладке открывается авторизация ЛК (Keycloak)
    const goToLk = banner.getByRole('link', { name: 'Перейти' });
    await expect(goToLk).toBeVisible({ timeout: 5000 });

    // Проверяем href ссылки — должна вести на lk.rgs.ru
    const goToLkHref = await goToLk.getAttribute('href');
    expect(goToLkHref).toMatch(/lk\.rgs\.ru/i);

    // Safari не всегда открывает новую вкладку — обрабатываем оба сценария
    const [authPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 10000 }).catch(() => null),
      goToLk.click({ noWaitAfter: true }),
    ]);

    if (authPage) {
      // Сценарий A: новая вкладка открылась
      const urlTimeout = browserName === 'webkit' ? 30000 : 15000;
      await authPage.waitForURL(
        /keycloak\.rgs\.ru\/auth\/realms\/ofr-clients\/protocol\/openid-connect\/auth/i,
        { timeout: urlTimeout }
      );
      const authUrl = new URL(authPage.url());
      expect(authUrl.hostname).toBe('keycloak.rgs.ru');
      expect(authUrl.pathname).toBe(
        '/auth/realms/ofr-clients/protocol/openid-connect/auth'
      );
      expect(authUrl.searchParams.get('client_id')).toBe('account');
      expect(authUrl.searchParams.get('redirect_uri')).toMatch(
        /^https:\/\/lk\.rgs\.ru\/?/i
      );
      expect(authUrl.searchParams.get('response_type')).toBe('code');
      expect(authUrl.searchParams.get('scope') || '').toContain('openid');
      expect(authUrl.searchParams.get('state')).toBeTruthy();
      expect(authUrl.searchParams.get('nonce')).toBeTruthy();

      await authPage.close();
      await page.bringToFront();

      // Ожидание возврата фокуса на исходную страницу
      await expect(banner).toBeVisible({ timeout: 10000 });
    } else {
      // Сценарий B: Safari — попап заблокирован
      // Проверяем, ушли ли со страницы /feedback
      const navigatedAway = await page
        .waitForURL(/lk\.rgs\.ru|keycloak\.rgs\.ru/, { timeout: 5000 })
        .then(() => true)
        .catch(() => false);

      if (navigatedAway) {
        // Навигация произошла в текущей вкладке — возвращаемся
        await page.goto('/feedback', { waitUntil: 'domcontentloaded' });
        await selectFromDropdown('Причина обращения', 'Полис страхования');
        await selectFromDropdown('Вид страхования', 'ОСАГО');
        await selectFromDropdown('С чем возникли проблемы', 'Расторжение договора');
        await expect(banner).toBeVisible({ timeout: 10000 });
      }
      // Если навигации не было — href уже проверен выше (lk.rgs.ru),
      // остаёмся на /feedback и продолжаем тест с кнопкой "Подробнее"
    }

    // Шаг 6: По клику на "Подробнее" открывается статья в Центре поддержки
    const detailsLink = banner.getByRole('link', { name: 'Подробнее' });
    await expect(detailsLink).toBeVisible({ timeout: 5000 });
    await detailsLink.click();

    // ОР: Открывается ссылка https://www.rgs.ru/faq?answer=Как досрочно прекратить договор ОСАГО?
    await expect(page).toHaveURL(/\/faq\?answer=/, { timeout: 15000 });
    const faqUrl = new URL(page.url());
    expect(faqUrl.hostname).toBe('www.rgs.ru');
    expect(faqUrl.pathname).toBe('/faq');
    expect(faqUrl.searchParams.get('answer')).toBe(
      'Как досрочно прекратить договор ОСАГО?'
    );

    // Шаг 7: Вернуться на страницу /feedback
    await page.goBack();
    await expect(page).toHaveURL(/\/feedback/, { timeout: 15000 });
  });
});

