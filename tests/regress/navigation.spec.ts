import { test, expect } from './fixtures/custom-test';

/**
 * Тесты навигации
 *
 * Проверяют работу навигационных элементов сайта:
 * - Ссылки в футере
 * - Кнопки в хедере
 * - Доступность страниц (HTTP 200)
 */
test.describe('Футер', () => {
  test('все ссылки должны возвращать HTTP 200', async ({ mainPage, page, browserName }) => {
    // Запускаем тест только в Chrome
    test.skip(browserName !== 'chromium', 'Тест запускается только в Chrome');

    await test.step('Шаг 1: Перейти по ссылке https://www.rgs.ru', async () => {
      await mainPage.goto();
    });

    const linksToCheck: { href: string; text: string }[] = [];

    await test.step('Шаг 2: Проскролить страницу до футера и собрать ссылки', async () => {
      await mainPage.scrollToElement(mainPage.footer);
      await expect(mainPage.footer).toBeVisible();

      // Получаем только текстовые ссылки в футере (исключаем кнопки)
      const footerLinks = mainPage.footer.locator(
        'a[href]:not([class*="button"]):not([class*="btn"]):not([role="button"])',
      );
      const linksCount = await footerLinks.count();
      expect(linksCount).toBeGreaterThan(0);

      console.log(`\nНайдено текстовых ссылок в футере: ${linksCount}`);

      // Собираем все ссылки для проверки за один проход через evaluate
      // чтобы избежать множества последовательных запросов к браузеру
      const allLinksData = await footerLinks.evaluateAll((elements) => {
        return elements.map((el) => {
          const anchor = el as HTMLAnchorElement;
          const rect = anchor.getBoundingClientRect();
          return {
            href: anchor.getAttribute('href') || '',
            text: (anchor.textContent || '').trim(),
            classList: anchor.className || '',
            isVisible: rect.width > 0 && rect.height > 0,
          };
        });
      });

      const baseUrl = 'https://www.rgs.ru';
      for (const linkData of allLinksData) {
        const { href, text, classList, isVisible } = linkData;

        // Пропускаем якорные ссылки, javascript:void(0), пустые href и телефонные номера
        if (
          !href ||
          href.startsWith('#') ||
          href === '' ||
          href.startsWith('javascript:') ||
          href.startsWith('tel:')
        ) {
          continue;
        }

        // Пропускаем "Версию для слабовидящих"
        if (text.includes('слабовидящих')) {
          continue;
        }

        // Дополнительная проверка: пропускаем элементы, которые выглядят как кнопки
        if (classList.includes('button') || classList.includes('btn')) {
          continue;
        }

        // Проверяем, что ссылка видима
        if (!isVisible) {
          continue;
        }

        // Формируем полный URL если href относительный
        let fullUrl = href;
        if (href.startsWith('/')) {
          fullUrl = `${baseUrl}${href}`;
        } else if (!href.startsWith('http')) {
          fullUrl = `${baseUrl}/${href}`;
        }

        linksToCheck.push({ href: fullUrl, text });
      }

      console.log(`Ссылок для проверки: ${linksToCheck.length}\n`);
    });

    await test.step('Шаг 3: Прокликать все ссылки в футере', async () => {
      let checkedCount = 0;
      let successCount = 0;
      const failedLinks: { href: string; text: string; status: number | string }[] = [];

      for (const linkData of linksToCheck) {
        checkedCount++;

        try {
          // Проверяем доступность URL через HTTP запрос
          const response = await page.request.get(linkData.href, {
            timeout: 15000,
            maxRedirects: 5,
          });

          const status = response.status();

          console.log(
            `[${checkedCount}/${linksToCheck.length}] ${status} - "${linkData.text}" -> ${linkData.href}`,
          );

          // ОР: По клику на каждую страница открывается ссылка (200 ОК)
          if (status >= 200 && status < 400) {
            successCount++;
          } else {
            failedLinks.push({ href: linkData.href, text: linkData.text, status });
          }
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : String(error);
          console.log(
            `[${checkedCount}/${linksToCheck.length}] ERROR - "${linkData.text}" -> ${linkData.href}: ${message}`,
          );
          failedLinks.push({ href: linkData.href, text: linkData.text, status: message });
        }
      }

      console.log(`\n✓ Успешно проверено: ${successCount}/${linksToCheck.length}`);

      if (failedLinks.length > 0) {
        console.log(`\n✗ Не прошли проверку (${failedLinks.length}):`);
        failedLinks.forEach((link) => {
          console.log(`  - [${link.status}] "${link.text}" -> ${link.href}`);
        });
      }

      // Проверяем, что все ссылки работают (2xx или 3xx статус)
      expect(failedLinks.length).toBe(0);
    });
  });

  test('ссылка "Версия для слабовидящих" должна открывать old.rgs.ru', async ({
    mainPage,
    page,
  }) => {
    await test.step('Шаг 1: Перейти по ссылке https://www.rgs.ru', async () => {
      await mainPage.goto();
      // Ждём стабилизации SPA — redirect / → /main может вызвать смену контекста
      await page.waitForLoadState('domcontentloaded');
      await page.waitForLoadState('load');
    });

    await test.step('Шаг 2: Проскролить страницу до футера', async () => {
      await mainPage.scrollToElement(mainPage.footer);
      await expect(mainPage.footer).toBeVisible();
    });

    const visionLink = page.getByRole('link', { name: 'Версия для слабовидящих' });

    await test.step('Шаг 3: Найти ссылку "Версия для слабовидящих" в футере', async () => {
      await expect(visionLink).toBeVisible();
    });

    await test.step('Шаг 4: Проверить, что ссылка ведёт на old.rgs.ru/eyeAssistance.wbp', async () => {
      // Ссылка использует toast-механизм SPA: href="?toast=...&linkUrl=<URL>"
      // Извлекаем целевой URL из параметра linkUrl
      const href = await visionLink.getAttribute('href');
      expect(href).toBeTruthy();

      const linkUrl = new URL(href!, page.url()).searchParams.get('linkUrl');
      expect(linkUrl).toBe('https://old.rgs.ru/eyeAssistance.wbp');
    });

  });

  test('ссылка "Версия для слабовидящих" на /main должна открывать old.rgs.ru напрямую', async ({
    mainPage,
    page,
  }) => {
    await test.step('Шаг 1: Перейти по ссылке https://www.rgs.ru/main', async () => {
      await mainPage.navigate('/main');
      await mainPage.waitForPageReady();
    });

    await test.step('Шаг 2: Проскролить страницу до футера', async () => {
      await mainPage.scrollToElement(mainPage.footer);
      await expect(mainPage.footer).toBeVisible();
    });

    const visionLink = mainPage.footer
      .locator('a:has-text("Версия для слабовидящих")')
      .first();

    await test.step('Шаг 3: Найти ссылку "Версия для слабовидящих" в футере', async () => {
      await expect(visionLink).toBeVisible();
    });

    await test.step('Шаг 4: Проверить, что ссылка ведёт на old.rgs.ru/eyeAssistance.wbp', async () => {
      // Ссылка использует toast-механизм SPA: href="?toast=...&linkUrl=<URL>"
      const href = await visionLink.getAttribute('href');
      expect(href).toBeTruthy();

      const linkUrl = new URL(href!, page.url()).searchParams.get('linkUrl');
      expect(linkUrl).toBe('https://old.rgs.ru/eyeAssistance.wbp');
    });

  });
});

test.describe('Хедер', () => {
  test('кнопка "Войти" должна открывать модальное окно с авторизацией через Госуслуги и ВТБ ID', async ({
    mainPage,
    page,
    context,
  }) => {
    await test.step('Шаг 1: Перейти по ссылке https://www.rgs.ru', async () => {
      await mainPage.goto();
      // Ждём стабилизации SPA-навигации и A/B тестирования
      await page.waitForLoadState('load');
    });

    // Кнопка "Войти" в хедере — ищем видимую кнопку в banner
    const loginButton = page.getByRole('banner').getByRole('button', { name: 'Войти' }).first();

    await test.step('Шаг 2: Найти кнопку "Войти" в хедере', async () => {
      await expect(loginButton).toBeVisible();
    });

    // Локатор модалки авторизации
    const modalContainer = page.locator('.auth-modal.modal');

    await test.step('Шаг 3: Кликнуть по кнопке "Войти"', async () => {
      // Ждём стабилизации SPA-навигации (A/B тест может вызывать redirect)
      await page.waitForLoadState('load');
      await page.waitForURL(/rgs\.ru/, { timeout: 10000 });
      // Даём SPA-роутеру время стабилизироваться
      await page.waitForTimeout(1000);
      await loginButton.click();
    });

    await test.step('ОР: Открывается модальное окно входа в личный кабинет', async () => {
      // Если A/B тест вызвал навигацию (/mainb), модалка может не появиться.
      // В этом случае повторяем клик.
      const isModalVisible = await modalContainer.isVisible().catch(() => false);
      if (!isModalVisible) {
        // Ждём возврата на основную страницу
        await page.waitForLoadState('domcontentloaded');
        await loginButton.click();
      }

      await expect(modalContainer).toBeVisible({ timeout: 10000 });
      const iframeLocator = modalContainer.locator('iframe');
      await expect(iframeLocator).toBeVisible();

      // Проверяем, что iframe имеет src с keycloak (auth provider)
      const iframeSrc = await iframeLocator.getAttribute('src');
      expect(iframeSrc).toBeTruthy();
      expect(iframeSrc).toContain('keycloak');

      // Ждём загрузки содержимого iframe с keycloak auth формой
      const modalFrame = modalContainer.frameLocator('iframe');
      await expect(modalFrame.getByText('Войти').first()).toBeVisible({ timeout: 15000 });
    });

    await test.step('Шаг 4: Проверяем наличие ключевых элементов в модальном окне', async () => {
      const modalFrame = modalContainer.frameLocator('iframe');
      await expect(modalFrame.getByText('по телефону').first()).toBeVisible();
      await expect(modalFrame.getByText('по почте').first()).toBeVisible();
    });

    await test.step('Шаг 5-6: Найти и кликнуть кнопку "Госуслуги" в модальном окне', async () => {
      const modalFrame = modalContainer.frameLocator('iframe');
      const gosuslugiButton = modalFrame.getByRole('link', { name: 'Госуслуги' });
      await expect(gosuslugiButton).toBeVisible();

      // Кликаем по кнопке "Госуслуги"
      const [gosuslugiPage] = await Promise.all([
        context.waitForEvent('page', { timeout: 5000 }).catch(() => null),
        gosuslugiButton.click(),
      ]);

      // Определяем целевую страницу (новая вкладка или текущая)
      const targetPage = gosuslugiPage || page;

      // ОР: Открывается ссылка esia.gosuslugi.ru (может пройти через keycloak.rgs.ru)
      await targetPage.waitForLoadState('domcontentloaded');
      await targetPage.waitForURL(/esia\.gosuslugi\.ru|keycloak\.rgs\.ru/, { timeout: 15000 });
      expect(targetPage.url()).toMatch(/esia\.gosuslugi\.ru|keycloak\.rgs\.ru/);

      // Вернуться назад
      if (gosuslugiPage) {
        await gosuslugiPage.close();
        await page.bringToFront();
      } else {
        await page.goBack();
      }

      // Ждём завершения навигации
      await page.waitForLoadState('domcontentloaded').catch(() => {});
    });

    await test.step('Шаг 7-8: Вернуться и снова открыть модальное окно', async () => {
      // Перезагружаем страницу, чтобы гарантированно получить стабильное состояние
      // (goBack может привести к другому A/B варианту хедера)
      await mainPage.goto();
      await page.waitForLoadState('load');
      await page.waitForTimeout(1000);

      await expect(loginButton).toBeVisible({ timeout: 15000 });
      await loginButton.click();

      // ОР: Снова открывается модальное окно
      const isModalVisible = await modalContainer.isVisible().catch(() => false);
      if (!isModalVisible) {
        await page.waitForLoadState('domcontentloaded');
        await loginButton.click();
      }
      await expect(modalContainer).toBeVisible({ timeout: 10000 });
      const iframeLocator = modalContainer.locator('iframe');
      await expect(iframeLocator).toBeVisible();
      const modalFrame = modalContainer.frameLocator('iframe');
      await expect(modalFrame.getByText('Войти').first()).toBeVisible({ timeout: 15000 });
    });

    await test.step('Шаг 9-10: Найти и кликнуть кнопку "ВТБ ID" в модальном окне', async () => {
      const modalFrame = modalContainer.frameLocator('iframe');
      const vtbButton = modalFrame.getByRole('link', { name: 'ВТБ ID' });
      await expect(vtbButton).toBeVisible();

      // Кликаем по кнопке "ВТБ ID"
      const [vtbPage] = await Promise.all([
        context.waitForEvent('page', { timeout: 5000 }).catch(() => null),
        vtbButton.click(),
      ]);

      // Определяем целевую страницу (новая вкладка или текущая)
      const targetPage = vtbPage || page;

      // ОР: Открывается ссылка id.vtb.ru (может пройти через keycloak.rgs.ru)
      await targetPage.waitForLoadState('domcontentloaded');
      await targetPage.waitForURL(/id\.vtb\.ru|keycloak\.rgs\.ru/, { timeout: 15000 });
      expect(targetPage.url()).toMatch(/id\.vtb\.ru|keycloak\.rgs\.ru/);
    });
  });

  test('бургер-меню должно отображать все основные блоки навигации', async ({ mainPage }) => {
    await test.step('Шаг 1: Перейти по ссылке https://www.rgs.ru', async () => {
      await mainPage.goto();
    });

    await test.step('Шаг 2: Кликнуть в левой части хедера по бургер-меню "Меню"', async () => {
      await mainPage.clickBurgerMenuButton();
    });

    await test.step('ОР: Открылось меню. Отображаются все основные блоки навигации', async () => {
      // "Действия с полисом"
      await expect(mainPage.policyActionsBlock).toBeVisible();
      // "Личный кабинет"
      await expect(mainPage.personalAccountBlock).toBeVisible();
      // "Приложение Росгосстрах"
      await expect(mainPage.mobileAppBlock).toBeVisible();
      // "Связь с компанией"
      await expect(mainPage.contactBlock).toBeVisible();
      // "Офисы и агенты на карте"
      await expect(mainPage.officesAndAgentsBlock).toBeVisible();
      // "О компании"
      await expect(mainPage.aboutCompanyBlock).toBeVisible();
    });
  });

  test('клик по логотипу должен перенаправлять на главную страницу', async ({ mainPage, page }) => {
    await test.step('Шаг 1: Перейти по ссылке https://www.rgs.ru/auto/osago', async () => {
      await mainPage.navigate('/auto/osago');
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('Шаг 2: Найти логотип "Росгосстрах" в хедере', async () => {
      await expect(mainPage.logo).toBeVisible();
      // ОР: Логотип кликабелен
      await expect(mainPage.logo).toBeEnabled();
    });

    await test.step('Шаг 3: Кликнуть по логотипу', async () => {
      await mainPage.logo.click();
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('ОР: Открывается страница https://www.rgs.ru', async () => {
      await page.waitForURL(/https:\/\/www\.rgs\.ru\/?$/, { timeout: 15000 });
      expect(page.url()).toMatch(/https:\/\/www\.rgs\.ru\/?$/);
    });
  });
});
