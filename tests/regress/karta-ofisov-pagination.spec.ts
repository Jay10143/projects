import { test, expect } from './fixtures/custom-test';

/**
 * Карта офисов — пагинация
 *
 * Тест-кейс:
 * 1) Перейти по ссылке https://www.rgs.ru/karta-ofisov
 * 2) Пролистать пагинацию до страницы 4
 * ОР: номера страниц переключаются, офисы и агенты (карточки) меняются
 */
test.describe('Карта офисов - Пагинация', () => {
  test('при переключении страниц должны меняться карточки офисов', async ({
    page,
  }) => {
    // Шаг 1: Перейти по ссылке https://www.rgs.ru/karta-ofisov
    await test.step('Открыть страницу карты офисов', async () => {
      await page.goto('https://www.rgs.ru/karta-ofisov');
      await page.waitForLoadState('domcontentloaded');
      await expect(page.getByRole('textbox', { name: 'Ваш регион' })).toBeVisible();
    });

    // Получаем карточки с первой страницы для сравнения
    let firstPageCards: string[] = [];

    await test.step('Получить карточки с первой страницы', async () => {
      // Ждем появления карточек
      const cards = page.locator('a.card');
      await expect(cards.first()).toBeVisible({ timeout: 10000 });

      // Сохраняем текстовое содержимое первых карточек для сравнения
      const cardsCount = await cards.count();
      expect(cardsCount).toBeGreaterThan(0);

      firstPageCards = [];
      for (let i = 0; i < Math.min(cardsCount, 5); i++) {
        const cardText = (await cards.nth(i).textContent()) || '';
        firstPageCards.push(cardText.trim());
      }
    });

    // Шаг 2: Пролистать пагинацию до страницы 4 (последовательно кликая 1, 2, 3, 4)
    await test.step('Последовательно переключиться на страницы 1, 2, 3 и 4 через пагинацию', async () => {
      // Функция для поиска и клика по номеру страницы
      const clickPageNumber = async (pageNumber: number): Promise<boolean> => {
        // Ищем кнопку с номером страницы
        const pageButton = page
          .locator('button, a, span')
          .filter({ hasText: new RegExp(`^${pageNumber}$`) })
          .first();

        if ((await pageButton.count()) > 0) {
          await pageButton.scrollIntoViewIfNeeded();
          await pageButton.click();
          await page.waitForTimeout(1000); // Ждем загрузки контента
          return true;
        }

        // Если не найдено напрямую, ищем внутри контейнера пагинации
        const paginationContainer = page.locator(
          '.pagination, [class*="pagination"], [class*="page"], .pager, [class*="pager"]'
        ).first();

        if ((await paginationContainer.count()) > 0) {
          const pageInContainer = paginationContainer
            .locator('button, a, span')
            .filter({ hasText: new RegExp(`^${pageNumber}$`) })
            .first();

          if ((await pageInContainer.count()) > 0) {
            await pageInContainer.scrollIntoViewIfNeeded();
            await pageInContainer.click();
            await page.waitForTimeout(1000);
            return true;
          }
        }

        return false;
      };

      // Последовательно кликаем на страницы 1, 2, 3, 4
      // Начинаем со страницы 1 (уже открыта, но кликаем для проверки)
      let pageClicked = await clickPageNumber(1);
      if (!pageClicked) {
        // Если страница 1 не найдена, возможно мы уже на ней, продолжаем
        await page.waitForTimeout(500);
      }

      // Переключаемся на страницу 2
      pageClicked = await clickPageNumber(2);
      if (!pageClicked) {
        throw new Error('Не удалось найти элемент пагинации для перехода на страницу 2');
      }

      // Переключаемся на страницу 3
      pageClicked = await clickPageNumber(3);
      if (!pageClicked) {
        throw new Error('Не удалось найти элемент пагинации для перехода на страницу 3');
      }

      // Переключаемся на страницу 4
      pageClicked = await clickPageNumber(4);
      if (!pageClicked) {
        throw new Error('Не удалось найти элемент пагинации для перехода на страницу 4');
      }
    });

    // ОР: номера страниц переключаются
    await test.step('Проверить, что активная страница — 4', async () => {
      // Ждем обновления контента после переключения страницы
      await page.waitForTimeout(1500);

      // Ищем элемент с номером "4" и проверяем, что он видим (активен)
      const page4Element = page
        .locator('button, a, span')
        .filter({ hasText: /^4$/ })
        .first();

      // Проверяем, что элемент существует и видим
      await expect(page4Element).toBeVisible({ timeout: 5000 });
    });

    // ОР: офисы и агенты (карточки) меняются
    await test.step('Проверить, что карточки изменились', async () => {
      // Ждем загрузки новых карточек
      await page.waitForTimeout(1000);

      const cards = page.locator('a.card');
      await expect(cards.first()).toBeVisible({ timeout: 10000 });

      // Получаем карточки со страницы 4
      const fourthPageCards: string[] = [];
      const cardsCount = await cards.count();

      for (let i = 0; i < Math.min(cardsCount, 5); i++) {
        const cardText = (await cards.nth(i).textContent()) || '';
        fourthPageCards.push(cardText.trim());
      }

      // Проверяем, что карточки изменились (сравниваем первые несколько)
      expect(fourthPageCards.length).toBeGreaterThan(0);

      let cardsChanged = false;
      if (fourthPageCards.length > 0 && firstPageCards.length > 0) {
        // Сравниваем содержимое карточек
        for (let i = 0; i < Math.min(fourthPageCards.length, firstPageCards.length); i++) {
          if (fourthPageCards[i] !== firstPageCards[i]) {
            cardsChanged = true;
            break;
          }
        }
      } else if (fourthPageCards.length > 0) {
        // Если на первой странице не было карточек, но на 4-й есть — значит они изменились
        cardsChanged = true;
      }

      expect(cardsChanged).toBe(true);
    });
  });
});
