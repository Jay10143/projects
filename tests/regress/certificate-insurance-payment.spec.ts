import { test, expect } from '@playwright/test';

test.describe('Форма ФНС - Справка об оплате', () => {
  test('чекбокс согласия должен показывать ошибку при отправке без отметки', async ({
    page,
    browserName,
  }) => {
    // Шаг 1: Открыть страницу формы
    await page.goto('/certificate-insurance-payment');
    await page.waitForLoadState('domcontentloaded');

    // Шаг 2: Проскролить страницу до заголовка "Согласие"
    const consentHeading = page.getByRole('heading', {
      name: 'Согласие',
      level: 4,
    });
    await expect(consentHeading).toBeVisible();
    await consentHeading.scrollIntoViewIfNeeded();

    const consentBlock = page.locator('.content-block', { has: consentHeading });
    const consentCheckbox = page.locator(
      'input#agreePrivacyData[type="checkbox"]'
    );
    await expect(consentCheckbox).toHaveCount(1);

    // Снимаем скриншоты только "квадратика" чекбокса (span.checkbox-box),
    // чтобы поведение было стабильным даже при переносах текста на мобильных.
    const consentCheckboxBox = page.locator(
      'label.checkbox.checkbox-border[for="agreePrivacyData"] span.checkbox-box'
    );
    await expect(consentCheckboxBox).toBeVisible();

    // (Опционально) Скриншотное тестирование состояния (unchecked)
    if (browserName === 'chromium') {
      await expect(consentCheckboxBox).toHaveScreenshot(
        'certificate-consent-checkbox-unchecked.png'
      );
    }

    // Шаг 3: Кликнуть по кнопке "Отправить"
    const submitButton = page.getByRole('button', { name: 'Отправить' });
    await expect(submitButton).toBeVisible();
    await submitButton.scrollIntoViewIfNeeded();
    await submitButton.click();

    // ОР: В блоке "Согласие" появляется сообщение "Поле обязательно"
    const consentError = consentBlock.locator('.input-error.checkbox-error', {
      hasText: 'Поле обязательно',
    });
    await expect(consentError).toBeVisible();

    // Шаг 4: Отметить чекбокс согласия
    // Кликаем по label (а не по span.checkbox-box) — на mobile Safari span не триггерит change event
    const consentLabel = page.locator('label.checkbox.checkbox-border[for="agreePrivacyData"]');
    await consentLabel.click();

    // ОР: Чекбокс отмечен
    await expect(consentCheckbox).toBeChecked();

    // ОР: Сообщение "Поле обязательно" исчезает
    await expect(consentError).toBeHidden();

    // (Опционально) Скриншотное тестирование состояния (checked)
    if (browserName === 'chromium') {
      await expect(consentCheckboxBox).toHaveScreenshot(
        'certificate-consent-checkbox-checked.png'
      );
    }
  });

  test('календарь должен открываться только по клику на иконку, "Отчетный год" - по клику на поле', async ({
    page,
  }) => {
    // Шаг 1: Открыть страницу формы
    await page.goto('/certificate-insurance-payment');
    await page.waitForLoadState('domcontentloaded');

    const datepickerPopup = page.locator('.mx-datepicker-popup');

    // Шаг 2: Найти все поля с datepicker (календарь)
    const getDateFields = () => page.locator('.input-container:has(.mx-datepicker)');
    const dateFieldsCount = await getDateFields().count();
    expect(dateFieldsCount).toBeGreaterThan(0);

    // Шаг 3: Для каждого поля с datepicker проверить:
    // - клик по полю не открывает календарь
    // - клик по иконке (справа) открывает календарь
    for (let i = 0; i < dateFieldsCount; i++) {
      // Чтобы не зависеть от поведения закрытия datepicker (особенно на mobile),
      // проверяем каждое поле на "чистой" странице.
      if (i > 0) {
        await page.reload();
        await page.waitForLoadState('domcontentloaded');
      }

      const fieldContainer = getDateFields().nth(i);
      await fieldContainer.scrollIntoViewIfNeeded();

      // Страховка: перед началом проверки календарь не должен быть открыт
      await expect(datepickerPopup).toHaveCount(0);

      // Клик по полю (внутри input-block, но не по иконке)
      const inputBlock = fieldContainer.locator('.input-block').first();
      await expect(inputBlock).toBeVisible();
      await inputBlock.click({ position: { x: 10, y: 10 } });

      // ОР: Календарь не открывается
      await expect(datepickerPopup).toHaveCount(0, { timeout: 1000 });

      // Клик по иконке календаря (input-append справа)
      const calendarIcon = fieldContainer.locator('.input-append').first();
      await expect(calendarIcon).toBeVisible();
      await calendarIcon.click();

      // ОР: Открывается попап календаря
      await expect(datepickerPopup).toBeVisible();
      await expect(page.locator('.mx-calendar')).toBeVisible();
    }

    // Шаг 4: Проверить исключение — плейсхолдер/поле "Отчетный год"
    await page.reload();
    await page.waitForLoadState('domcontentloaded');

    const reportingYearContainer = page.locator('.input-container', {
      has: page.getByText('Отчетный год', { exact: true }),
    });
    await expect(reportingYearContainer).toBeVisible();
    await reportingYearContainer.scrollIntoViewIfNeeded();

    // Кликнуть по полю "Отчетный год" (multiselect)
    const reportingYearSelect = reportingYearContainer.locator('.multiselect').first();
    await expect(reportingYearSelect).toBeVisible();
    await reportingYearSelect.click();

    // ОР: Открывается выпадающий список годов
    const yearDropdown = page.locator('ul.multiselect__content');
    await expect(yearDropdown).toBeVisible();
    await expect(yearDropdown.locator('li').first()).toContainText(/\d{4}/);

    // ОР: Календарь (datepicker) при этом не отображается
    await expect(datepickerPopup).toHaveCount(0);
  });
});

