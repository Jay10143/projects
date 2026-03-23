import { test, expect } from './fixtures/custom-test';
import { VIEWPORTS } from './fixtures/test-data';

/**
 * Карусель тарифов ОСАГО (mobile) — регрессия overflow
 *
 * Баг: кастомные стили на карусели vue-agile приводили к тому, что на мобильном
 * viewport блок "Цена ОСАГО" выезжал за границы экрана — страница ломалась,
 * появлялся горизонтальный скролл, можно было неадекватно отдалить страницу.
 *
 * Страница: /for-companies/auto/osago
 */

const OSAGO_URL = '/for-companies/auto/osago';
const SECTION_SELECTOR = 'section.osago-calc';
const CAROUSEL_SELECTOR = '.osago-calc .agile.slider-container';
const CAROUSEL_DOTS_SELECTOR = '.osago-calc .agile__dots button';
const ACTIVE_SLIDE_SELECTOR = '.osago-calc .agile__slide--active';

/** Проверяет что body не шире viewport (нет горизонтального overflow) */
async function expectNoHorizontalOverflow(page: import('@playwright/test').Page, context?: string) {
  const { bodyScrollWidth, viewportWidth } = await page.evaluate(() => ({
    bodyScrollWidth: document.body.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(bodyScrollWidth, context ?? 'Горизонтальный overflow на странице').toBeLessThanOrEqual(viewportWidth);
}

test.describe('Карусель тарифов ОСАГО — Mobile', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.MOBILE);
    await page.goto(OSAGO_URL, { waitUntil: 'domcontentloaded' });
    await expect(page.locator(CAROUSEL_SELECTOR)).toBeVisible({ timeout: 15000 });
  });

  test('страница не имеет горизонтального overflow', async ({ page }) => {
    await page.locator(CAROUSEL_SELECTOR).scrollIntoViewIfNeeded();
    await expectNoHorizontalOverflow(page);
  });

  test('блок карусели не выходит за границы viewport', async ({ page }) => {
    await page.locator(CAROUSEL_SELECTOR).scrollIntoViewIfNeeded();

    await test.step('Секция osago-calc не шире viewport', async () => {
      const { sectionWidth, viewportWidth } = await page.evaluate((sel) => {
        const section = document.querySelector(sel)!;
        return {
          sectionWidth: section.getBoundingClientRect().width,
          viewportWidth: window.innerWidth,
        };
      }, SECTION_SELECTOR);
      expect(sectionWidth).toBeLessThanOrEqual(viewportWidth);
    });

    await test.step('Карусель-контейнер не шире viewport', async () => {
      const { carouselRight, viewportWidth } = await page.evaluate((sel) => {
        const el = document.querySelector(sel)!;
        const rect = el.getBoundingClientRect();
        return { carouselRight: rect.right, viewportWidth: window.innerWidth };
      }, CAROUSEL_SELECTOR);
      expect(carouselRight).toBeLessThanOrEqual(viewportWidth + 1);
    });
  });

  test('первая карточка не выходит за границы viewport', async ({ page }) => {
    await page.locator(CAROUSEL_SELECTOR).scrollIntoViewIfNeeded();

    const firstSlide = page.locator(ACTIVE_SLIDE_SELECTOR).first();
    await expect(firstSlide).toBeVisible();

    const box = await firstSlide.boundingBox();
    expect(box).not.toBeNull();

    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewportWidth + 1);
    expect(box!.x).toBeGreaterThanOrEqual(0);
  });

  test('пагинация: точки видимы и переключают слайды', async ({ page }) => {
    await page.locator(CAROUSEL_SELECTOR).scrollIntoViewIfNeeded();

    const dots = page.locator(CAROUSEL_DOTS_SELECTOR);
    const dotsCount = await dots.count();
    expect(dotsCount).toBeGreaterThanOrEqual(2);

    await test.step('Клик по второй точке переключает слайд', async () => {
      const firstSlideText = await page.locator(ACTIVE_SLIDE_SELECTOR).first().innerText();

      await dots.nth(1).click();
      await page.waitForTimeout(500);

      const newSlideText = await page.locator(ACTIVE_SLIDE_SELECTOR).first().innerText();
      expect(newSlideText).not.toBe(firstSlideText);
    });

    await test.step('После переключения нет горизонтального overflow', async () => {
      await expectNoHorizontalOverflow(page);
    });
  });

  test('навигация по всем слайдам через пагинацию', async ({ page }) => {
    await page.locator(CAROUSEL_SELECTOR).scrollIntoViewIfNeeded();

    const dots = page.locator(CAROUSEL_DOTS_SELECTOR);
    const dotsCount = await dots.count();

    for (let i = 0; i < dotsCount; i++) {
      await dots.nth(i).click();
      await page.waitForTimeout(400);
      await expectNoHorizontalOverflow(page, `Overflow на слайде ${i + 1}`);
    }
  });

  test('кнопка "Оформить" видима и кликабельна', async ({ page }) => {
    const section = page.locator(SECTION_SELECTOR);
    const button = section.getByRole('button', { name: /оформить/i });

    await button.scrollIntoViewIfNeeded();
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();

    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewportWidth);
    expect(box!.x).toBeGreaterThanOrEqual(0);
  });

  test('ресайз mobile → desktop → mobile не ломает страницу', async ({ page }) => {
    await test.step('Нет overflow на mobile', async () => {
      await expectNoHorizontalOverflow(page, 'Overflow на mobile (до ресайза)');
    });

    await test.step('Переключаемся на desktop и проверяем', async () => {
      await page.setViewportSize(VIEWPORTS.DESKTOP);
      // Ждём перерисовки — vue-agile пересоздаёт DOM при ресайзе
      await page.waitForTimeout(1000);
      await expectNoHorizontalOverflow(page, 'Overflow на desktop');
    });

    await test.step('Возвращаемся на mobile и проверяем', async () => {
      await page.setViewportSize(VIEWPORTS.MOBILE);
      await page.waitForTimeout(1000);
      await expectNoHorizontalOverflow(page, 'Overflow на mobile (после ресайза)');
    });
  });
});
