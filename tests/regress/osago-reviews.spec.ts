import { test, expect } from '@playwright/test';
import { OsagoReviewsPage } from './pages/OsagoReviewsPage';

/**
 * Тест-кейсы для страницы ОСАГО - секция "Что говорят наши клиенты"
 * 
 * Используется Page Object Model для структурирования тестов
 * 
 * Проверяют:
 * - Отображение отзывов клиентов
 * - Навигацию по карточкам отзывов (стрелки вправо/влево)
 * - Открытие полного отзыва в модальном окне
 * - Наличие всех элементов в модальном окне (оценка, заголовок, текст, дата, автор, ссылка)
 * - Переход на внешний сайт sravni.ru
 * - Закрытие модального окна кликом вне него
 */
test.describe('ОСАГО - Отзывы клиентов', () => {
  test('полный флоу: навигация → модальное окно → sravni.ru → закрытие', async ({ page }) => {
    const osagoPage = new OsagoReviewsPage(page);

    // Шаг 1: Переход на страницу ОСАГО
    await osagoPage.goto();

    // Шаг 2: Скролл до секции "Что говорят наши клиенты"
    await osagoPage.scrollToReviewsSection();
    
    // ОР: Отображаются отзывы
    await osagoPage.expectReviewsVisible();

    // Шаг 3: Клик по стрелочке вправо
    await osagoPage.clickNextArrow();
    
    // ОР: Карточки с отзывами пролистываются

    // Шаг 4: Клик по стрелочке влево
    await osagoPage.clickPrevArrow();
    
    // ОР: Карточки с отзывами пролистываются

    // Шаг 5: Клик по кнопке "Читать дальше" в любой карточке
    await osagoPage.clickReadMore();
    
    // ОР: Открывается окно с отзывом со всеми необходимыми элементами
    await osagoPage.expectReviewModalOpen();

    // Шаг 6: Клик по "Читать на" (переход на sravni.ru)
    const sravniPage = await osagoPage.clickSravniLink();
    
    // ОР: В новой вкладке открылся отзыв на странице сайта sravni.ru
    expect(sravniPage.url()).toContain('sravni.ru');

    // Шаг 7: Возврат на страницу с открытым модальным окном
    await page.bringToFront();
    await sravniPage.close();
    
    // Проверяем, что модальное окно все еще открыто
    await osagoPage.expectReviewModalOpen();

    // Шаг 8: Клик вне окна с отзывом
    await osagoPage.clickOutsideModal();
    
    // ОР: Окно с отзывом скрылось
    await osagoPage.expectModalClosed();
  });

  test('стрелки навигации должны переключать карточки отзывов', async ({ page }) => {
    const osagoPage = new OsagoReviewsPage(page);

    await osagoPage.goto();
    await osagoPage.scrollToReviewsSection();
    await osagoPage.expectReviewsVisible();

    // Проверяем навигацию вправо и влево несколько раз
    await osagoPage.clickNextArrow();
    await osagoPage.clickNextArrow();
    await osagoPage.clickPrevArrow();
  });

  test('Открытие и закрытие модального окна отзыва', async ({ page }) => {
    const osagoPage = new OsagoReviewsPage(page);

    await osagoPage.goto();
    await osagoPage.scrollToReviewsSection();
    await osagoPage.expectReviewsVisible();

    // Открываем модальное окно
    await osagoPage.clickReadMore();
    await osagoPage.expectReviewModalOpen();

    // Закрываем модальное окно
    await osagoPage.clickOutsideModal();
  });
});
