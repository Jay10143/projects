import { test, expect } from './fixtures/custom-test';

/**
 * Тест-кейсы для поведения хедера при прокрутке страницы
 *
 * Покрытие:
 * - Проверка сжатия хедера при прокрутке с помощью скриншотов
 * - Проверка изменения внешнего вида хедера (цвет меняется на белый)
 */
test.describe('Хедер - Скролл', () => {
  test.beforeEach(async ({ mainPage }) => {
    await mainPage.navigate('/mainb');
    await mainPage.waitForPageReady();
  });

  test('должен сжиматься и менять цвет на белый при прокрутке вниз', async ({ mainPage, networkMonitor }) => {
    // Закрываем cookie-баннер, если он появился (может повлиять на скриншот)
    await mainPage.acceptCookies();

    // Шаг 1: Сделать скриншот хедера до прокрутки
    await test.step('Сделать скриншот хедера до прокрутки', async () => {
      // Ждем стабилизации страницы (загрузка шрифтов, изображений, анимаций)
      await mainPage.page.waitForTimeout(3000);
      await expect(mainPage.header).toHaveScreenshot('header-before-scroll.png', {
        maxDiffPixels: 1000,
        timeout: 30000,
        animations: 'disabled',
      });
    });

    // Шаг 2: Прокрутить страницу вниз на 1-2 экрана (примерно 1500 пикселей)
    await test.step('Прокрутить страницу вниз на 1-2 экрана', async () => {
      // Прокручиваем на высоту двух экранов
      await mainPage.scrollDown(1500);
      // Ожидание завершения анимации сжатия хедера
      await mainPage.page.waitForTimeout(1000);
    });

    // Шаг 3: Сделать скриншот хедера после прокрутки
    await test.step('Сделать скриншот хедера после прокрутки и проверить изменение', async () => {
      // Хедер должен измениться (сжаться и стать белым)
      await expect(mainPage.header).toHaveScreenshot('header-after-scroll.png', {
        maxDiffPixels: 1000,
        timeout: 30000,
        animations: 'disabled',
      });
    });

    // Шаг 4: Проверить отсутствие сетевых ошибок
    await test.step('Проверить отсутствие сетевых ошибок', async () => {
      networkMonitor.expectNoErrors();
    });
  });
});
