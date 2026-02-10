import { test, expect } from './fixtures/custom-test';
import { CATEGORIES_TO_TEST, MAIN_URLS, FOOTER_PHONES } from './constants/main.constants';
import { VIEWPORTS } from './fixtures/test-data';

/**
 * Тест-кейсы для главной страницы
 *
 * Покрытие:
 * - Навигация по категориям в хедере
 * - Переходы на соответствующие страницы
 * - Проверка футера (Cookie Policy, баннеры, телефоны)
 * - Hover-эффекты и состояния UI
 */
test.describe('Главная страница - Категории в хедере', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.rgs.ru/mainb');
  });

  test('все категории должны быть видимы', async ({ mainPage }) => {
    for (const category of CATEGORIES_TO_TEST) {
      await mainPage.expectCategoryLinkVisible(category.name);
    }
  });

  test('все категории должны быть кликабельны', async ({ mainPage }) => {
    for (const category of CATEGORIES_TO_TEST) {
      await mainPage.expectCategoryLinkClickable(category.name);
    }
  });

  // Параметризованные тесты для каждой категории
  for (const category of CATEGORIES_TO_TEST) {
    test(
      `клик по "${category.name}" должен открывать соответствующую страницу`,
      async ({ mainPage, page, networkMonitor }) => {
        // Шаг 1: Проверить видимость ссылки
        await test.step('Проверить видимость ссылки на категорию', async () => {
          await mainPage.expectCategoryLinkVisible(category.name);
        });

        // Шаг 2: Проверить кликабельность
        await test.step('Проверить кликабельность ссылки', async () => {
          await mainPage.expectCategoryLinkClickable(category.name);
        });

        // Шаг 3: Проверить hover-эффект
        await test.step('Проверить hover-эффект на ссылке', async () => {
          await mainPage.hoverCategoryLink(category.name);
          await mainPage.expectCategoryLinkHoverEffect(category.name);
        });

        // Шаг 4: Кликнуть на ссылку
        await test.step('Кликнуть на ссылку категории', async () => {
          await mainPage.clickCategoryLink(category.name);
        });

        // Шаг 5: Проверить URL
        await test.step('Проверить URL после перехода', async () => {
          await expect(page).toHaveURL(category.url);
        });

        // Шаг 6: Проверить загрузку страницы
        await test.step('Проверить загрузку страницы', async () => {
          const logo = page.getByRole('link', { name: 'Логотип - Главная' });
          await expect(logo).toBeVisible({ timeout: 10000 });
        });

        // Шаг 7: Проверить отсутствие сетевых ошибок
        await test.step('Проверить отсутствие сетевых ошибок', async () => {
          networkMonitor.expectNoErrors();
        });
      }
    );
  }
});

/**
 * Тест-кейсы для футера главной страницы
 *
 * Покрытие:
 * - Ссылка на Cookie Policy
 * - Баннер мобильного приложения
 * - Телефонные номера
 */
test.describe('Главная страница - Футер', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.rgs.ru/mainb');
  });

  test(
    'ссылка Cookie Policy должна быть красной и вести на страницу политики',
    async ({ mainPage, page }) => {
      // Шаг 1: Проверить видимость ссылки в футере
      await test.step('Проверить видимость ссылки Cookie Policy', async () => {
        await mainPage.expectCookiePolicyLinkVisible();
      });

      // Шаг 2: Проверить цвет ссылки (красный)
      await test.step('Проверить красный цвет ссылки', async () => {
        await mainPage.expectCookiePolicyLinkIsRed();
      });

      // Шаг 3: Проверить кликабельность
      await test.step('Проверить кликабельность ссылки', async () => {
        await mainPage.expectCookiePolicyLinkClickable();
      });

      // Шаг 4: Кликнуть на ссылку
      await test.step('Кликнуть на ссылку Cookie Policy', async () => {
        await mainPage.clickCookiePolicyLink();
      });

      // Шаг 5: Проверить URL
      await test.step('Проверить переход на страницу Cookie Policy', async () => {
        await expect(page).toHaveURL(MAIN_URLS.COOKIE_POLICY);
      });

      // Шаг 6: Проверить загрузку страницы
      await test.step('Проверить загрузку страницы Cookie Policy', async () => {
        const heading = page.getByRole('heading', {
          name: 'Соглашение в отношении использования файлов cookie',
          level: 1,
        });
        await expect(heading).toBeVisible({ timeout: 10000 });
      });
    }
  );

  test(
    'баннер мобильного приложения должен иметь hover-эффект и открывать страницу приложения',
    async ({ mainPage }) => {
      // Шаг 1: Проверить видимость баннера
      await test.step('Проверить видимость баннера в футере', async () => {
        await mainPage.expectMobileAppBannerVisible();
      });

      // Шаг 2: Проверить кликабельность
      await test.step('Проверить кликабельность баннера', async () => {
        await mainPage.expectMobileAppBannerClickable();
      });

      // Шаг 3: Проверить hover-эффект
      await test.step('Навести курсор и проверить hover-эффект', async () => {
        await mainPage.hoverMobileAppBanner();
        await mainPage.expectMobileAppBannerHoverEffect();
      });

      // Шаг 4: Кликнуть на баннер (откроется в новой вкладке)
      await test.step('Кликнуть на баннер', async () => {
        const newPage = await mainPage.clickMobileAppBanner();

        // Шаг 5: Проверить URL новой вкладки
        await expect(newPage).toHaveURL(MAIN_URLS.MOBILE_APP);

        // Шаг 6: Проверить загрузку страницы
        const heading = newPage.getByRole('heading', {
          name: /Мобильное прилoжeниe Росгосстрах/i,
          level: 1,
        });
        await expect(heading).toBeVisible({ timeout: 10000 });

        // Закрыть новую вкладку
        await newPage.close();
      });
    }
  );

  test('телефоны должны отображаться с корректными номерами и href', async ({ mainPage }) => {
    // Шаг 1: Проверить видимость всех телефонов
    await test.step('Проверить видимость телефонов', async () => {
      await mainPage.expectPhoneLinkVisible('international');
      await mainPage.expectPhoneLinkVisible('short');
      await mainPage.expectPhoneLinkVisible('tollFree');
    });

    // Шаг 2: Проверить текст телефонов
    await test.step('Проверить текст телефонов', async () => {
      await mainPage.expectPhoneLinkText('international', FOOTER_PHONES.INTERNATIONAL.text);
      await mainPage.expectPhoneLinkText('short', FOOTER_PHONES.SHORT.text);
      await mainPage.expectPhoneLinkText('tollFree', FOOTER_PHONES.TOLL_FREE.text);
    });

    // Шаг 3: Проверить href телефонов
    await test.step('Проверить href телефонов', async () => {
      await mainPage.expectPhoneLinkHref('international', FOOTER_PHONES.INTERNATIONAL.href);
      await mainPage.expectPhoneLinkHref('short', FOOTER_PHONES.SHORT.href);
      await mainPage.expectPhoneLinkHref('tollFree', FOOTER_PHONES.TOLL_FREE.href);
    });
  });
});

/**
 * Тест-кейсы для мобильной версии футера
 */
test.describe('Главная страница - Футер (мобильная версия)', () => {
  test.beforeEach(async ({ page }) => {
    // Устанавливаем мобильный viewport
    await page.setViewportSize(VIEWPORTS.MOBILE);
    await page.goto('https://www.rgs.ru/mainb');
  });

  test('международный телефон должен быть кликабельным', async ({ mainPage }) => {
    await test.step('Проверить видимость телефона', async () => {
      await mainPage.expectPhoneLinkVisible('international');
    });

    await test.step('Кликнуть на телефон', async () => {
      await mainPage.clickPhoneLink('international');
    });

    await test.step('Проверить href ссылки', async () => {
      await mainPage.expectPhoneLinkHref('international', FOOTER_PHONES.INTERNATIONAL.href);
    });
  });

  test('короткий номер должен быть кликабельным', async ({ mainPage }) => {
    await test.step('Проверить видимость телефона', async () => {
      await mainPage.expectPhoneLinkVisible('short');
    });

    await test.step('Кликнуть на телефон', async () => {
      await mainPage.clickPhoneLink('short');
    });

    await test.step('Проверить href ссылки', async () => {
      await mainPage.expectPhoneLinkHref('short', FOOTER_PHONES.SHORT.href);
    });
  });

  test('бесплатный номер должен быть кликабельным', async ({ mainPage }) => {
    await test.step('Проверить видимость телефона', async () => {
      await mainPage.expectPhoneLinkVisible('tollFree');
    });

    await test.step('Кликнуть на телефон', async () => {
      await mainPage.clickPhoneLink('tollFree');
    });

    await test.step('Проверить href ссылки', async () => {
      await mainPage.expectPhoneLinkHref('tollFree', FOOTER_PHONES.TOLL_FREE.href);
    });
  });
});

/**
 * Тест-кейсы для выбора города
 *
 * Покрытие:
 * - Открытие модального окна выбора города
 * - Выбор города из списка
 * - Обновление кнопок в хедере и футере
 */
test.describe('Главная страница - Выбор города', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.rgs.ru/mainb');
  });

  test(
    'выбор города в хедере должен обновлять кнопки в хедере и футере',
    async ({ mainPage }) => {
      // Шаг 1: Проверить видимость кнопки выбора города в хедере
      await test.step('Проверить видимость кнопки выбора города в хедере', async () => {
        await mainPage.expectCityButtonHeaderVisible();
      });

      // Шаг 2: Получить текущее значение кнопки (обычно "Москва")
      await test.step('Получить текущее значение кнопки', async () => {
        const currentCity = await mainPage.getCityButtonHeaderText();
        expect(currentCity).toBeTruthy();
      });

      // Шаг 3: Кликнуть на кнопку выбора города в хедере
      await test.step('Кликнуть на кнопку выбора города в хедере', async () => {
        await mainPage.clickCityButtonHeader();
      });

      // Шаг 4: Проверить, что модальное окно открылось
      await test.step('Проверить открытие модального окна выбора города', async () => {
        await mainPage.expectCityModalOpen();
      });

      // Шаг 5: Выбрать город "Санкт-Петербург" из списка
      await test.step('Выбрать город "Санкт-Петербург" из списка', async () => {
        await mainPage.selectCity('Санкт-Петербург');
      });

      // Шаг 6: Проверить, что кнопка в хедере изменилась на "Санкт-Петербург"
      await test.step('Проверить изменение кнопки в хедере на "Санкт-Петербург"', async () => {
        await mainPage.expectCityButtonHeaderText('Санкт-Петербург');
      });

      // Шаг 7: Проверить, что кнопка в футере также изменилась на "Санкт-Петербург"
      await test.step('Проверить изменение кнопки в футере на "Санкт-Петербург"', async () => {
        await mainPage.expectCityButtonFooterText('Санкт-Петербург');
      });
    }
  );

  test(
    'выбор города в футере должен обновлять кнопки в хедере и футере',
    async ({ mainPage }) => {
      // Шаг 1: Проверить видимость кнопки выбора города в футере
      await test.step('Проверить видимость кнопки выбора города в футере', async () => {
        await mainPage.expectCityButtonFooterVisible();
      });

      // Шаг 2: Получить текущее значение кнопки
      await test.step('Получить текущее значение кнопки в футере', async () => {
        const currentCity = await mainPage.getCityButtonFooterText();
        expect(currentCity).toBeTruthy();
      });

      // Шаг 3: Кликнуть на кнопку выбора города в футере
      await test.step('Кликнуть на кнопку выбора города в футере', async () => {
        await mainPage.clickCityButtonFooter();
      });

      // Шаг 4: Проверить, что модальное окно открылось
      await test.step('Проверить открытие модального окна выбора города', async () => {
        await mainPage.expectCityModalOpen();
      });

      // Шаг 5: Выбрать город "Казань" из списка
      await test.step('Выбрать город "Казань" из списка', async () => {
        await mainPage.selectCity('Казань');
      });

      // Шаг 6: Проверить, что кнопка в хедере изменилась на "Казань"
      await test.step('Проверить изменение кнопки в хедере на "Казань"', async () => {
        await mainPage.expectCityButtonHeaderText('Казань');
      });

      // Шаг 7: Проверить, что кнопка в футере также изменилась на "Казань"
      await test.step('Проверить изменение кнопки в футере на "Казань"', async () => {
        await mainPage.expectCityButtonFooterText('Казань');
      });
    }
  );
});

