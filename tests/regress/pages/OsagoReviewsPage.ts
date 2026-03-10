import { Page, Locator, expect } from '@playwright/test';
import { OSAGO_REVIEWS_CONSTANTS } from '../constants/osago-reviews.constants';

/**
 * Page Object для страницы ОСАГО с отзывами клиентов
 * 
 * Инкапсулирует все элементы страницы и действия с ними
 */
export class OsagoReviewsPage {
  readonly page: Page;
  
  // Основные элементы страницы
  readonly reviewsHeading: Locator;
  readonly readMoreButtons: Locator;
  readonly nextArrow: Locator;
  readonly prevArrow: Locator;
  readonly reviewModal: Locator;
  readonly reviewModalCloseButton: Locator;
  readonly sravniLink: Locator;
  
  // Константы
  private readonly TIMEOUT = 10000;

  constructor(page: Page) {
    this.page = page;
    
    // Инициализация локаторов на основе реальной структуры страницы
    this.reviewsHeading = page.getByRole('heading', { name: OSAGO_REVIEWS_CONSTANTS.SECTION_TITLE, level: 2 });
    // Кнопки "Читать дальше"
    this.readMoreButtons = page.locator('button').filter({ hasText: OSAGO_REVIEWS_CONSTANTS.READ_MORE_BUTTON_TEXT });
    // Кнопки навигации карусели (стрелки)
    this.nextArrow = page.locator('button.next').first();
    this.prevArrow = page.locator('button.prev').first();
    // Модальное окно с отзывом (класс .detail-review-content)
    this.reviewModal = page.locator('.detail-review-content');
    // Кнопка закрытия модального окна (класс .hide)
    this.reviewModalCloseButton = page.locator('button.hide');
    // Ссылка на Sravni.ru в модальном окне
    this.sravniLink = page.locator('a.detail-review__link[href*="sravni.ru"]');
  }

  /**
   * Открывает страницу ОСАГО
   */
  async goto(): Promise<void> {
    await this.page.goto(OSAGO_REVIEWS_CONSTANTS.PATH, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Скроллит страницу до секции с отзывами
   */
  async scrollToReviewsSection(): Promise<void> {
    // Ждём полной загрузки страницы, чтобы SPA завершил ре-рендеры
    await this.page.waitForLoadState('load');
    // Скроллим к заголовку через JavaScript — это не зависит от attached state локатора
    await this.page.evaluate((title) => {
      const heading = Array.from(document.querySelectorAll('h2')).find(h =>
        h.textContent?.includes(title)
      );
      heading?.scrollIntoView({ behavior: 'instant', block: 'center' });
    }, OSAGO_REVIEWS_CONSTANTS.SECTION_TITLE);
    // Проверяем, что заголовок виден (Playwright автоматически ждёт re-attach)
    await expect(this.reviewsHeading).toBeVisible({ timeout: this.TIMEOUT });
  }

  /**
   * Проверяет, что отзывы отображаются
   */
  async expectReviewsVisible(): Promise<void> {
    // Проверяем, что хотя бы одна кнопка "Читать дальше" видима
    // Используем JavaScript для проверки видимости
    const hasVisibleButton = await this.page.evaluate(() => {
      const heading = Array.from(document.querySelectorAll('h2')).find(h => 
        h.textContent?.includes('Что говорят наши клиенты')
      );
      if (!heading) return false;
      
      const section = heading.closest('section, div[class*="section"]') || heading.parentElement?.parentElement;
      if (!section) return false;
      
      const buttons = Array.from(section.querySelectorAll('button')).filter(btn => 
        btn.textContent?.includes('Читать дальше')
      );
      
      return buttons.some(btn => btn.offsetParent !== null);
    });
    
    expect(hasVisibleButton).toBe(true);
  }

  /**
   * Кликает по стрелке вправо (следующий отзыв)
   */
  async clickNextArrow(): Promise<void> {
    // Ждем, пока кнопка станет видимой
    await this.nextArrow.waitFor({ state: 'visible', timeout: this.TIMEOUT });
    // Используем JavaScript клик для обхода проблем с анимацией карусели
    await this.page.evaluate(() => {
      const button = document.querySelector('button.next');
      if (button) (button as HTMLElement).click();
    });
    // Ждем завершения анимации карусели
    await this.page.waitForTimeout(800);
  }

  /**
   * Кликает по стрелке влево (предыдущий отзыв)
   */
  async clickPrevArrow(): Promise<void> {
    // Ждем, пока кнопка станет видимой
    await this.prevArrow.waitFor({ state: 'visible', timeout: this.TIMEOUT });
    // Используем JavaScript клик для обхода проблем с анимацией карусели
    await this.page.evaluate(() => {
      const button = document.querySelector('button.prev');
      if (button) (button as HTMLElement).click();
    });
    // Ждем завершения анимации карусели
    await this.page.waitForTimeout(800);
  }

  /**
   * Кликает по кнопке "Читать дальше" в первой видимой карточке
   */
  async clickReadMore(): Promise<void> {
    // Используем JavaScript для клика на первую видимую кнопку "Читать дальше"
    const clicked = await this.page.evaluate(() => {
      const heading = Array.from(document.querySelectorAll('h2')).find(h => 
        h.textContent?.includes('Что говорят наши клиенты')
      );
      if (!heading) return false;
      
      const section = heading.closest('section, div[class*="section"]') || heading.parentElement?.parentElement;
      if (!section) return false;
      
      const buttons = Array.from(section.querySelectorAll('button')).filter(btn => 
        btn.textContent?.includes('Читать дальше')
      );
      
      const visibleButton = buttons.find(btn => btn.offsetParent !== null);
      if (visibleButton) {
        visibleButton.click();
        return true;
      }
      return false;
    });
    
    if (!clicked) {
      throw new Error('No visible "Читать дальше" button found');
    }
    
    // Ждем открытия модального окна
    await this.page.waitForTimeout(500);
  }

  /**
   * Проверяет, что модальное окно с отзывом открылось и содержит все необходимые элементы
   */
  async expectReviewModalOpen(): Promise<void> {
    // Ждем, пока модальное окно станет видимым
    await expect(this.reviewModal).toBeVisible({ timeout: this.TIMEOUT });
    
    // Ждем, пока ссылка на Sravni.ru станет видимой
    await expect(this.sravniLink).toBeVisible({ timeout: this.TIMEOUT });

    // Проверяем наличие звезд рейтинга (изображения или SVG)
    const stars = this.reviewModal.locator('img, svg').first();
    await expect(stars).toBeVisible();

    // Проверяем наличие заголовка отзыва
    const title = this.reviewModal.locator('h3, h2').first();
    await expect(title).toBeVisible();

    // Проверяем содержимое модального окна
    const textContent = await this.reviewModal.textContent();
    expect(textContent).toMatch(OSAGO_REVIEWS_CONSTANTS.REVIEW_DATE_PATTERN); // Дата
    expect(textContent).toBeTruthy(); // Текст отзыва не пустой
    expect(textContent!.length).toBeGreaterThan(50); // Текст отзыва достаточно длинный
    expect(textContent).toMatch(OSAGO_REVIEWS_CONSTANTS.REVIEW_AUTHOR_PATTERN); // Имя автора
  }

  /**
   * Кликает по ссылке "Читать на Сравни.ру" и возвращает новую вкладку
   */
  async clickSravniLink(): Promise<Page> {
    // Проверяем, что ссылка видима
    await expect(this.sravniLink).toBeVisible({ timeout: this.TIMEOUT });
    
    // Ждем открытия новой вкладки
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent('page'),
      this.sravniLink.click()
    ]);
    
    // Ждем загрузки новой страницы
    await newPage.waitForLoadState('domcontentloaded');
    
    return newPage;
  }

  /**
   * Проверяет, что страница Sravni.ru загрузилась
   */
  async expectSravniPageLoaded(newPage: Page): Promise<void> {
    await newPage.waitForLoadState();
    expect(newPage.url()).toContain(OSAGO_REVIEWS_CONSTANTS.SRAVNI_URL_PART);
  }

  /**
   * Закрывает модальное окно кликом по кнопке закрытия
   */
  async closeReviewModal(): Promise<void> {
    await this.reviewModalCloseButton.waitFor({ state: 'visible', timeout: this.TIMEOUT });
    await this.reviewModalCloseButton.click();
    await expect(this.reviewModal).toBeHidden({ timeout: this.TIMEOUT });
  }

  /**
   * Закрывает модальное окно кликом вне его
   */
  async clickOutsideModal(): Promise<void> {
    // Кликаем в углу страницы, вне модального окна
    await this.page.mouse.click(10, 10);
    // Ждем, пока модальное окно скроется
    await this.page.waitForTimeout(500);
    await expect(this.reviewModal).toBeHidden({ timeout: this.TIMEOUT });
  }

  /**
   * Проверяет, что модальное окно скрыто
   */
  async expectModalClosed(): Promise<void> {
    await expect(this.reviewModal).toBeHidden({ timeout: this.TIMEOUT });
  }
}
