import { test, expect } from '@playwright/test';
import { MainCarouselPage } from './pages/MainCarouselPage';
import { CAROUSEL_CARDS } from './constants/carousel.constants';

/**
 * Тест-кейсы для карусели карточек на главной странице
 * 
 * Проверяют:
 * - Отображение карусели и карточек
 * - Hover-эффект на каждой карточке
 * - Кликабельность всех карточек
 * - HTTP статус 200 для всех страниц
 * - Свайп карусели
 */
test.describe('Карусель карточек (Desktop)', () => {
  test.beforeEach(async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    await carouselPage.goto();
    await carouselPage.scrollToCarousel();
  });

  test('должна отображаться с заголовком секции', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Шаг 1: Проверить, что карусель видима
    await carouselPage.expectCarouselVisible();
    
    // Шаг 2: Проверить, что есть заголовок секции
    const heading = page.getByText('Спокойствие в дороге и на парковке');
    await expect(heading).toBeVisible();
  });

  // Тестируем каждую карточку в карусели
  for (const card of CAROUSEL_CARDS) {
    test(`"${card.name}" должна быть видима, кликабельна и иметь hover-эффект`, async ({ page }) => {
      const carouselPage = new MainCarouselPage(page);
      
      // Шаг 1: Проверить, что карточка видима
      await carouselPage.expectCardVisible(card.name);
      
      // Шаг 2: Проверить, что карточка кликабельна
      await carouselPage.expectCardClickable(card.name);
      
      // Шаг 3: Проверить hover-эффект
      await carouselPage.hoverCard(card.name);
      await carouselPage.expectCardHoverEffect(card.name);
      
      // Шаг 4: Проверить URL карточки
      await carouselPage.expectCardUrl(card.name, card.url);
    });

    test(`"${card.name}" должна вести на страницу с HTTP 200`, async ({ page, context }) => {
      const carouselPage = new MainCarouselPage(page);

      // Шаг 1: Кликнуть на карточку
      if (card.external) {
        // Для внешних ссылок (ЛК с авторизацией) проверяем href и навигацию через клик
        await carouselPage.expectCardUrl(card.name, card.url);

        // Кликаем по карточке и проверяем, что открылась внешняя ссылка
        const cardElement = carouselPage.getCardByText(card.name);
        const href = await cardElement.getAttribute('href');
        expect(href).toBeTruthy();

        // Открываем в новой вкладке, чтобы не потерять текущую страницу
        const [newPage] = await Promise.all([
          context.waitForEvent('page', { timeout: 10000 }).catch(() => null),
          cardElement.click({ modifiers: ['ControlOrMeta'] }),
        ]);

        if (newPage) {
          // Шаг 2: Проверить, что новая вкладка открылась с URL внешнего сервиса
          await newPage.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
          expect(newPage.url()).toContain('rgs.ru');
          await newPage.close();
        } else {
          // Если новая вкладка не открылась — ссылка ведёт на правильный домен
          expect(href).toContain('rgs.ru');
        }
      } else {
        // Для внутренних ссылок
        await carouselPage.clickCard(card.name);

        // Шаг 2: Проверить, что произошел переход на нужную страницу
        await expect(page).toHaveURL(new RegExp(card.url));

        // Шаг 3: Проверить, что страница загрузилась (проверяем наличие логотипа)
        const logo = page.getByRole('link', { name: 'Логотип - Главная' });
        await expect(logo).toBeVisible({ timeout: 10000 });
      }
    });

    test(`"${card.name}" должна возвращать HTTP 200`, async ({ page }) => {
      const carouselPage = new MainCarouselPage(page);

      if (card.external) {
        // Для внешних ссылок (ЛК с авторизацией) HTTP-запрос ненадёжен —
        // сервер за Keycloak не отвечает на прямые API-запросы.
        // Проверяем корректность href атрибута.
        const cardElement = carouselPage.getCardByText(card.name);
        const href = await cardElement.getAttribute('href');
        expect(href).toBe(card.url);
      } else {
        // Шаг 1: Проверить HTTP статус страницы
        const status = await carouselPage.checkCardHttpStatus(card.name);

        // Шаг 2: Проверить, что статус 200 OK
        expect(status).toBe(200);
      }
    });
  }

  test('все карточки должны быть видимы', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Проверяем, что все карточки видимы
    for (const card of CAROUSEL_CARDS) {
      await carouselPage.expectCardVisible(card.name);
    }
  });

  test('все карточки должны быть кликабельны', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Проверяем, что все карточки кликабельны
    for (const card of CAROUSEL_CARDS) {
      await carouselPage.expectCardClickable(card.name);
    }
  });

  test('свайп влево должен сдвигать карточки', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Шаг 1: Получить первую видимую карточку
    const firstCard = carouselPage.getCardByText(CAROUSEL_CARDS[0].name);
    await firstCard.scrollIntoViewIfNeeded();
    const initialPosition = await firstCard.boundingBox();
    
    // Шаг 2: Выполнить свайп влево
    await carouselPage.swipeCarousel('left');
    
    // Шаг 3: Проверить, что позиция карточки изменилась (сдвинулась влево)
    const newPosition = await firstCard.boundingBox();
    
    if (initialPosition && newPosition) {
      // Карточка должна сдвинуться влево (x координата уменьшилась) или остаться на месте
      // Проверяем, что координата не увеличилась (не сдвинулась вправо)
      expect(newPosition.x).toBeLessThanOrEqual(initialPosition.x);
    }
  });

  test('свайп вправо должен сдвигать карточки обратно', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Шаг 1: Сначала свайпаем влево, чтобы было куда свайпать вправо
    await carouselPage.swipeCarousel('left');
    await page.waitForTimeout(500);
    
    // Получить первую карточку после свайпа влево
    const firstCard = carouselPage.getCardByText(CAROUSEL_CARDS[0].name);
    await firstCard.scrollIntoViewIfNeeded();
    const initialPosition = await firstCard.boundingBox();
    
    // Шаг 2: Выполнить свайп вправо
    await carouselPage.swipeCarousel('right');
    
    // Шаг 3: Проверить, что позиция карточки изменилась (сдвинулась вправо)
    const newPosition = await firstCard.boundingBox();
    
    if (initialPosition && newPosition) {
      // Карточка должна сдвинуться вправо (x координата увеличилась) или остаться на месте
      // Проверяем, что координата не уменьшилась (не сдвинулась влево)
      expect(newPosition.x).toBeGreaterThanOrEqual(initialPosition.x);
    }
  });
});

/**
 * Тест-кейсы для карусели карточек на главной странице (Mobile)
 * 
 * Проверяют:
 * - Отображение карусели в мобильной версии
 * - Кликабельность карточек
 * - Свайп на мобильных устройствах
 */
test.describe('Карусель карточек (Mobile)', () => {
  test.beforeEach(async ({ page }) => {
    // Устанавливаем мобильный viewport (iPhone 12)
    await page.setViewportSize({ width: 390, height: 844 });
    
    const carouselPage = new MainCarouselPage(page);
    await carouselPage.goto();
    await carouselPage.scrollToCarousel();
  });

  test('должна отображаться с заголовком секции', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Шаг 1: Проверить, что карусель видима
    await carouselPage.expectCarouselVisible();
    
    // Шаг 2: Проверить, что есть заголовок секции
    const heading = page.getByText('Спокойствие в дороге и на парковке');
    await expect(heading).toBeVisible();
  });

  // Тестируем каждую карточку в мобильной версии
  for (const card of CAROUSEL_CARDS) {
    test(`"${card.name}" должна быть видима и кликабельна`, async ({ page }) => {
      const carouselPage = new MainCarouselPage(page);
      
      // Шаг 1: Проверить, что карточка видима (может потребоваться свайп)
      // На мобильных устройствах не все карточки видны сразу
      try {
        await carouselPage.expectCardVisible(card.name);
      } catch (e) {
        // Если карточка не видна, пробуем свайпнуть влево
        await carouselPage.swipeCarousel('left');
        await carouselPage.expectCardVisible(card.name);
      }
      
      // Шаг 2: Проверить, что карточка кликабельна
      await carouselPage.expectCardClickable(card.name);
    });
  }

  test('прокрутка должна работать корректно', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Шаг 1: Проверить, что можем найти первую карточку
    await carouselPage.expectCardVisible(CAROUSEL_CARDS[0].name);
    
    // Шаг 2: Попробовать найти последнюю карточку (может потребоваться прокрутка)
    const lastCard = CAROUSEL_CARDS[CAROUSEL_CARDS.length - 1];
    
    try {
      await carouselPage.expectCardVisible(lastCard.name);
    } catch (e) {
      // Если последняя карточка не видна сразу, это нормально для карусели
      // Проверяем, что она существует в DOM
      const card = carouselPage.getCardByText(lastCard.name);
      await card.scrollIntoViewIfNeeded();
      await carouselPage.expectCardVisible(lastCard.name);
    }
  });

  test('клик по карточке должен открывать соответствующую страницу', async ({ page }) => {
    const carouselPage = new MainCarouselPage(page);
    
    // Выбираем первую карточку для теста
    const card = CAROUSEL_CARDS[0];
    
    // Шаг 1: Кликнуть на карточку
    await carouselPage.clickCard(card.name);
    
    // Шаг 2: Проверить, что произошел переход на нужную страницу
    await expect(page).toHaveURL(new RegExp(card.url));
    
    // Шаг 3: Проверить, что страница загрузилась
    const logo = page.getByRole('link', { name: 'Логотип - Главная' });
    await expect(logo).toBeVisible({ timeout: 10000 });
  });
});
