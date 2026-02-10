import { test, expect } from './fixtures/custom-test';
import { VIEWPORTS } from './fixtures/test-data';

/**
 * Карта офисов (mobile) — горизонтальный скролл карточек в блоке "Ближайшие"
 *
 * Важно:
 * - Геолокацию запрещаем (по умолчанию страница использует регион "Москва")
 * - Проверяем, что контейнер карточек действительно скроллится по оси X
 */
test.describe('Карта офисов - Mobile', () => {
  test('карточки "Ближайшие" должны скроллиться горизонтально', async ({ page }) => {
    await test.step('Запретить доступ к геолокации (до загрузки страницы)', async () => {
      await page.context().clearPermissions();
      await page.addInitScript(() => {
        const deniedError: GeolocationPositionError = {
          code: 1,
          message: 'User denied Geolocation',
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3,
        };
        if (!navigator.geolocation) return;

        // @ts-ignore
        navigator.geolocation.getCurrentPosition = (_success, error) => {
          if (typeof error === 'function') error(deniedError);
        };
        // @ts-ignore
        navigator.geolocation.watchPosition = (_success, error) => {
          if (typeof error === 'function') error(deniedError);
          return 0;
        };
      });
    });

    await test.step('Открыть страницу карты офисов в mobile viewport', async () => {
      await page.setViewportSize(VIEWPORTS.MOBILE);
      await page.goto('https://www.rgs.ru/karta-ofisov');
      await page.waitForLoadState('domcontentloaded');
      await expect(page.getByRole('textbox', { name: 'Регион' })).toBeVisible();
    });

    await test.step('Таб "Офисы": проскроллить карточки "Ближайшие" влево и вправо', async () => {
      const officesTab = page.locator('.types .action').filter({ hasText: 'Офисы' }).first();
      await expect(officesTab).toBeVisible();
      await officesTab.click();
      await expect(page.locator('.types .action.active')).toHaveText('Офисы');

      const officesNearestCarousel = getNearestCarousel(page);
      await assertHorizontalScroll(officesNearestCarousel);
    });

    await test.step('Таб "Агенты": проскроллить карточки "Ближайшие" влево и вправо', async () => {
      const agentsTab = page.locator('.types .action').filter({ hasText: 'Агенты' }).first();
      await expect(agentsTab).toBeVisible();
      await agentsTab.click();
      await expect(page).toHaveURL(/\/karta-ofisov\/?\?type=agents/);
      await expect(page.locator('.types .action.active')).toHaveText('Агенты');

      const agentsNearestCarousel = getNearestCarousel(page);
      await assertHorizontalScroll(agentsNearestCarousel);
    });
  });
});

function getNearestCarousel(page: import('@playwright/test').Page) {
  const title = page.locator('.title').filter({ hasText: 'Ближайшие' }).first();
  const carousel = title.locator('xpath=following-sibling::*[1]');
  return carousel;
}

async function assertHorizontalScroll(carousel: import('@playwright/test').Locator) {
  await expect(carousel).toBeVisible();
  await expect(carousel).toHaveClass(/list-scrolled/);
  await expect(carousel.locator('a').nth(1)).toBeVisible();

  const { scrollWidth, clientWidth, scrollLeft } = await carousel.evaluate((el) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    scrollLeft: el.scrollLeft,
  }));

  expect(scrollWidth).toBeGreaterThan(clientWidth);

  // Скроллим "вправо" (контент уезжает влево → scrollLeft растёт)
  await carousel.evaluate((el) => {
    el.scrollLeft = Math.min(el.scrollLeft + 300, el.scrollWidth);
  });
  const afterRight = await carousel.evaluate((el) => el.scrollLeft);
  expect(afterRight).toBeGreaterThan(scrollLeft);

  // Скроллим "влево" (возвращаем к началу)
  await carousel.evaluate((el) => {
    el.scrollLeft = 0;
  });
  const afterLeft = await carousel.evaluate((el) => el.scrollLeft);
  expect(afterLeft).toBeLessThan(afterRight);
}

