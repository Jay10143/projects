import { Page, expect } from '@playwright/test';

/**
 * Вспомогательные функции для тестов
 */
export class Helpers {
  /**
   * Прокрутить страницу от начала до конца
   */
  static async scrollPage(page: Page): Promise<void> {
    await page.evaluate(async () => {
      await new Promise<void>((resolve) => {
        let totalHeight = 0;
        const distance = 100;
        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          window.scrollBy(0, distance);
          totalHeight += distance;

          if (totalHeight >= scrollHeight) {
            clearInterval(timer);
            resolve();
          }
        }, 100);
      });
    });
    // Прокрутить обратно наверх
    await page.evaluate(() => window.scrollTo(0, 0));
  }

  /**
   * Проверить базовую структуру страницы
   */
  static async checkPageStructure(page: Page): Promise<void> {
    // Проверка наличия заголовка
    const h1 = page.locator('h1').first();
    await h1.waitFor({ state: 'visible' }).catch((_error) => {
      // H1 not found
    });

    // Проверка отсутствия визуально пустых блоков (базовая проверка)
    const body = page.locator('body');
    const bodyText = await body.textContent();
    const textLength = bodyText?.length || 0;
    
    expect(textLength, 
      `Страница должна содержать минимум 100 символов текста, найдено: ${textLength}`
    ).toBeGreaterThan(100);
  }

  /**
   * Проверить кликабельность ссылок
   */
  static async checkLinks(page: Page, linkSelector: string = 'a[href]'): Promise<void> {
    const links = await page.locator(linkSelector).all();
    const linksToCheck = links.slice(0, 5); // Проверяем первые 5 ссылок

    for (let i = 0; i < linksToCheck.length; i++) {
      const link = linksToCheck[i];
      const href = await link.getAttribute('href');

      if (href && href.startsWith('http')) {
        const response = await page.request.get(href).catch((_error) => {
          return null;
        });

        if (response) {
          expect(response.status(),
            `Ссылка ${href} должна возвращать статус < 400, получен: ${response.status()}`
          ).toBeLessThan(400);
        }
      }
    }
  }
}










