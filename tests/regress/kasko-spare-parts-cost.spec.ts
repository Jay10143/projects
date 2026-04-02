import { test, expect } from '@playwright/test';
import { KaskoSparePartsCostPage } from './pages/KaskoSparePartsCostPage';
import {
  SECTION_HEADING,
  DEFAULT_CAR,
  EXPECTED_BRANDS,
  GEELY_MODELS,
  PRICE_CHECK_DATA,
  SWITCH_CAR,
} from './constants/kasko-spare-parts.constants';

/**
 * Регресс-тесты: Блок стоимости запчастей КАСКО
 * Страница: /auto/ekasko
 * Тест-кейсы: CS-T2316 — CS-T2334
 */

test.describe('КАСКО. Блок стоимости запчастей', () => {
  let spPage: KaskoSparePartsCostPage;

  test.beforeEach(async ({ page }) => {
    spPage = new KaskoSparePartsCostPage(page);
    await spPage.goto();
    await spPage.scrollToBlock();
  });

  // ============ Отображение блока (CS-T2316) ============

  test.describe('Отображение блока при загрузке', () => {
    test('CS-T2316: блок отображается со всеми элементами', async () => {
      // Шаг 1: Заголовок блока
      await spPage.expectBlockVisible();
      await expect(spPage.heading).toContainText(SECTION_HEADING);

      // Шаг 2: Выпадающие списки марки и модели
      await spPage.expectDropdownsVisible();

      // Шаг 3: Схема автомобиля
      await spPage.expectCarImageVisible();

      // Шаг 4: Интерактивные точки деталей
      const dotsCount = await spPage.detailDots.count();
      expect(dotsCount).toBeGreaterThanOrEqual(6);

      // Шаг 5: Блок графика
      await spPage.expectChartBlockVisible();

      // Шаг 6: Средняя цена полиса КАСКО
      await spPage.expectCascoPriceVisible();

      // Шаг 7: Кнопка «Перейти к расчету»
      await spPage.expectSubmitButtonVisible();
    });
  });

  // ============ Выбор марки и модели (CS-T2317, CS-T2327, CS-T2332) ============

  test.describe('Выбор марки и модели автомобиля', () => {
    test('CS-T2317: выбор марки и модели из выпадающих списков', async () => {
      // Шаг 1: Открыть список марок, проверить наличие ожидаемых брендов
      const brands = await spPage.getBrandDropdownOptions();
      for (const brand of EXPECTED_BRANDS) {
        expect(brands, `Марка "${brand}" должна быть в списке`).toContain(brand);
      }

      // Шаг 2: Выбрать марку Geely
      await spPage.selectBrand(DEFAULT_CAR.brand);
      await expect(spPage.brandValue).toHaveText(DEFAULT_CAR.brand);

      // Шаг 3: Открыть список моделей, проверить модели Geely
      const models = await spPage.getModelDropdownOptions();
      for (const model of GEELY_MODELS) {
        expect(models, `Модель "${model}" должна быть в списке`).toContain(model);
      }

      // Шаг 4: Выбрать модель Monjaro
      await spPage.selectModel(DEFAULT_CAR.model);
      await expect(spPage.modelValue).toHaveText(DEFAULT_CAR.model);
    });

    test('CS-T2327: при выборе марки модель заполняется автоматически', async () => {
      // Шаг 1: Выбрать марку Toyota
      await spPage.selectBrand('Toyota');
      await expect(spPage.brandValue).toHaveText('Toyota');

      // Шаг 2: Поле модели должно заполниться первым значением
      const modelText = await spPage.modelValue.textContent();
      expect(modelText?.trim().length).toBeGreaterThan(0);
    });

    test('CS-T2332: быстрое переключение между марками и моделями', async () => {
      // Шаг 1: Выбрать Geely / Monjaro
      await spPage.selectBrandAndModel(DEFAULT_CAR.brand, DEFAULT_CAR.model);

      // Шаг 2: Сразу переключить на Toyota
      await spPage.selectBrand(SWITCH_CAR.brand);
      await expect(spPage.brandValue).toHaveText(SWITCH_CAR.brand);

      // Шаг 3: Выбрать модель Camry
      await spPage.selectModel(SWITCH_CAR.model);
      await expect(spPage.modelValue).toHaveText(SWITCH_CAR.model);

      // Данные обновились без ошибок — точки деталей видимы
      const dotsCount = await spPage.detailDots.count();
      expect(dotsCount).toBeGreaterThanOrEqual(6);
    });
  });

  // ============ Попапы деталей (CS-T2318, CS-T2319, CS-T2325, CS-T2328) ============

  test.describe('Интерактивные точки деталей на схеме', () => {
    test.beforeEach(async () => {
      await spPage.selectBrandAndModel(DEFAULT_CAR.brand, DEFAULT_CAR.model);
    });

    test('CS-T2318: клик по точке «Бампер передний» открывает данные в графике', async () => {
      // Шаг 1: Кликнуть по точке «Бампер передний»
      await spPage.clickDetailDot('Бампер передний');

      // Шаг 2: Подзаголовок графика содержит название детали
      await expect(spPage.chartSubtitle).toContainText('Бампер передний');

      // Шаг 3: Отображаются цены
      const startPrice = await spPage.getChartStartPrice();
      const endPrice = await spPage.getChartEndPrice();
      expect(startPrice).toMatch(/[\d\s]+/);
      expect(endPrice).toMatch(/[\d\s]+/);

      // Шаг 4: Отображается процент изменения
      const percentage = await spPage.getChartPercentage();
      expect(percentage).toMatch(/[+\-−]?\s*\d+%/);
    });

    test('CS-T2319/CS-T2328: последовательное переключение между деталями и проверка данных', async () => {
      // Шаг 1: Кликнуть «Фара передняя правая»
      await spPage.clickDetailDot('Фара передняя правая');
      await expect(spPage.chartSubtitle).toContainText('Фара передняя правая');
      const headlightPrice = await spPage.getChartStartPrice();
      expect(headlightPrice).toMatch(/[\d\s]+/);

      // Шаг 2: Кликнуть «Капот» — данные обновляются
      await spPage.clickDetailDot('Капот');
      await expect(spPage.chartSubtitle).toContainText('Капот');
      const hoodPrice = await spPage.getChartStartPrice();
      expect(hoodPrice).toMatch(/[\d\s]+/);

      // Шаг 3: Кликнуть «Бампер передний» — данные обновляются
      await spPage.clickDetailDot('Бампер передний');
      await expect(spPage.chartSubtitle).toContainText('Бампер передний');
    });

    test('CS-T2325: метки положения (Слева, Справа, Сзади, Спереди) не являются кнопками', async () => {
      const allButtons = spPage.section.locator('button.dot-wrapper');
      const buttonsCount = await allButtons.count();

      for (let i = 0; i < buttonsCount; i++) {
        const tooltipText = await allButtons.nth(i).locator('span.tooltip').textContent();
        expect(tooltipText).not.toMatch(/^(Слева|Справа|Сзади|Спереди)$/);
      }
    });
  });

  // ============ Графики и данные (CS-T2320, CS-T2322, CS-T2324, CS-T2333, CS-T2334) ============

  test.describe('График изменения цены и данные', () => {
    test('CS-T2320/CS-T2333: график с данными — формат цен, процентов, дат', async () => {
      await spPage.selectBrandAndModel(DEFAULT_CAR.brand, DEFAULT_CAR.model);
      await spPage.clickDetailDot('Бампер передний');

      // Шаг 1: Цены в формате «XXX XXX ₽»
      const startPrice = await spPage.getChartStartPrice();
      const endPrice = await spPage.getChartEndPrice();
      expect(startPrice).toMatch(/[\d\s]+(,\d+)?\s*₽/);
      expect(endPrice).toMatch(/[\d\s]+(,\d+)?\s*₽/);

      // Шаг 2: Процент изменения
      const percentage = await spPage.getChartPercentage();
      expect(percentage).toMatch(/[+\-−]?\s*\d+%/);

      // Шаг 3: Даты в формате MM.YYYY
      const dates = await spPage.getChartDates();
      expect(dates.start).toMatch(/^\d{2}\.\d{4}$/);
      expect(dates.end).toMatch(/^\d{2}\.\d{4}$/);
    });

    for (const data of PRICE_CHECK_DATA) {
      test(`CS-T2324: корректность цен для ${data.brand} ${data.model} — ${data.partName}`, async () => {
        await spPage.selectBrandAndModel(data.brand, data.model);
        await spPage.clickDetailDot(data.partName);

        // Проверяем формат и наличие данных
        const startPriceText = await spPage.getChartStartPrice();
        const endPriceText = await spPage.getChartEndPrice();

        expect(startPriceText).toMatch(/[\d\s]+(,\d+)?\s*₽/);
        expect(endPriceText).toMatch(/[\d\s]+(,\d+)?\s*₽/);

        // Цены должны быть положительными числами
        const parsePrice = (text: string) =>
          parseFloat(text.replace(/[^\d,]/g, '').replace(',', '.'));
        expect(parsePrice(startPriceText)).toBeGreaterThan(0);
        expect(parsePrice(endPriceText)).toBeGreaterThan(0);

        const percentage = await spPage.getChartPercentage();
        if (percentage !== '') {
          expect(percentage).toMatch(/\d+%/);
        }
      });
    }

    test('CS-T2334: корректность расчёта процента изменения', async () => {
      await spPage.selectBrandAndModel('Changan', 'UNI-K');
      await spPage.clickDetailDot('Бампер передний');

      // Получаем цены из графика
      const startPriceText = await spPage.getChartStartPrice();
      const endPriceText = await spPage.getChartEndPrice();
      const percentageText = await spPage.getChartPercentage();

      // Парсим числа (убираем пробелы, ₽, заменяем запятую на точку)
      const parsePrice = (text: string): number => {
        const cleaned = text.replace(/[^\d,\.]/g, '').replace(',', '.');
        return parseFloat(cleaned);
      };

      const startPrice = parsePrice(startPriceText);
      const endPrice = parsePrice(endPriceText);

      // Расчёт ожидаемого процента
      const expectedPercent = Math.round(((endPrice - startPrice) / startPrice) * 100);

      // Парсим отображаемый процент
      const displayedPercent = parseInt(percentageText.replace(/[^\d\-−]/g, ''), 10);

      // Допускаем погрешность ±1%
      expect(Math.abs(Math.abs(displayedPercent) - Math.abs(expectedPercent))).toBeLessThanOrEqual(1);
    });
  });

  // ============ Кнопка «Перейти к расчету» (CS-T2323) ============

  test.describe('Кнопка «Перейти к расчету»', () => {
    test('CS-T2323: клик по кнопке скроллит к калькулятору', async () => {
      // Шаг 1: Кнопка видима
      await spPage.expectSubmitButtonVisible();

      // Шаг 2: Кликнуть по кнопке
      await spPage.clickSubmitButton();

      // Шаг 3: Калькулятор в области видимости (ждём завершения плавного скролла)
      await expect(async () => {
        const isVisible = await spPage.isCalculatorInViewport();
        expect(isVisible).toBe(true);
      }).toPass({ timeout: 3000 });
    });
  });
});
