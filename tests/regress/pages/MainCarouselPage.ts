import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object для карусели карточек на главной странице
 * 
 * Инкапсулирует элементы карусели и действия с ними
 */
export class MainCarouselPage {
  readonly page: Page;
  
  // Контейнер карусели
  readonly carouselContainer: Locator;
  
  // Константы
  private readonly BASE_PATH = '/main';

  constructor(page: Page) {
    this.page = page;
    
    // Находим контейнер с каруселью карточек
    // Ищем секцию "Спокойствие в дороге и на парковке"
    this.carouselContainer = page.locator('text=Спокойствие в дороге и на парковке').locator('..');
  }

  /**
   * Открывает главную страницу
   */
  async goto(): Promise<void> {
    await this.page.goto(this.BASE_PATH, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Получает все карточки в карусели
   */
  getCarouselCards(): Locator {
    // Находим все ссылки в контейнере карусели
    return this.page.locator('a').filter({ 
      has: this.page.locator('img'),
    });
  }

  /**
   * Получает карточку по тексту
   * @param cardText - текст на карточке
   */
  getCardByText(cardText: string): Locator {
    return this.page.locator('a').filter({ hasText: cardText }).first();
  }

  /**
   * Проверяет, что карусель отображается
   */
  async expectCarouselVisible(): Promise<void> {
    // Проверяем, что есть заголовок "Спокойствие в дороге и на парковке"
    const heading = this.page.getByText('Спокойствие в дороге и на парковке');
    await expect(heading).toBeVisible({ timeout: 10000 });
  }

  /**
   * Проверяет, что карточка отображается
   * @param cardText - текст на карточке
   */
  async expectCardVisible(cardText: string): Promise<void> {
    const card = this.getCardByText(cardText);
    await expect(card).toBeVisible({ timeout: 10000 });
  }

  /**
   * Проверяет hover-эффект на карточке
   * @param cardText - текст на карточке
   */
  async expectCardHoverEffect(cardText: string): Promise<void> {
    const card = this.getCardByText(cardText);
    
    // Наводим курсор
    await card.hover();
    
    // Проверяем cursor: pointer (или auto для Safari)
    const cursorStyle = await card.evaluate((element) => {
      return window.getComputedStyle(element).cursor;
    });
    
    // Определяем браузер через browser type
    const browserType = this.page.context().browser()?.browserType().name();
    const isSafari = browserType === 'webkit';
    
    // В Safari может возвращаться как 'pointer', так и 'auto', в других браузерах - 'pointer'
    if (isSafari) {
      expect(['pointer', 'auto']).toContain(cursorStyle);
    } else {
      expect(cursorStyle).toBe('pointer');
    }
  }

  /**
   * Кликает на карточку
   * @param cardText - текст на карточке
   */
  async clickCard(cardText: string): Promise<void> {
    const card = this.getCardByText(cardText);
    await card.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Кликает на карточку, которая открывается в новой вкладке
   * @param cardText - текст на карточке
   * @returns новая страница
   */
  async clickCardNewTab(cardText: string): Promise<Page> {
    const card = this.getCardByText(cardText);
    
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent('page'),
      card.click(),
    ]);
    
    await newPage.waitForLoadState('domcontentloaded');
    return newPage;
  }

  /**
   * Проверяет, что карточка кликабельна
   * @param cardText - текст на карточке
   */
  async expectCardClickable(cardText: string): Promise<void> {
    const card = this.getCardByText(cardText);
    await expect(card).toBeEnabled();
    
    // Проверяем, что есть href
    const href = await card.getAttribute('href');
    expect(href).toBeTruthy();
  }

  /**
   * Проверяет URL карточки
   * @param cardText - текст на карточке
   * @param expectedUrl - ожидаемый URL
   */
  async expectCardUrl(cardText: string, expectedUrl: string): Promise<void> {
    const card = this.getCardByText(cardText);
    
    // Если это внешняя ссылка, проверяем полный URL
    if (expectedUrl.startsWith('http')) {
      await expect(card).toHaveAttribute('href', expectedUrl);
    } else {
      // Для внутренних ссылок проверяем, что href содержит путь
      const href = await card.getAttribute('href');
      expect(href).toContain(expectedUrl);
    }
  }

  /**
   * Выполняет свайп карусели (drag & drop)
   * @param direction - направление свайпа ('left' или 'right')
   */
  async swipeCarousel(direction: 'left' | 'right'): Promise<void> {
    // Находим контейнер с карточками
    const container = this.page.locator('text=Спокойствие в дороге и на парковке')
      .locator('..')
      .locator('..') // Родительский контейнер
      .first();
    
    // Получаем размеры контейнера
    const box = await container.boundingBox();
    if (!box) {
      throw new Error('Cannot find carousel container');
    }
    
    // Начальная точка - центр контейнера
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;
    
    // Конечная точка зависит от направления
    const endX = direction === 'left' 
      ? startX - box.width / 3  // Свайп влево
      : startX + box.width / 3; // Свайп вправо
    const endY = startY;
    
    // Выполняем drag & drop
    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(endX, endY, { steps: 10 });
    await this.page.mouse.up();
    
    // Ждем завершения анимации
    await this.page.waitForTimeout(500);
  }

  /**
   * Проверяет статус HTTP ответа для карточки
   * @param cardText - текст на карточке
   * @returns статус ответа
   */
  async checkCardHttpStatus(cardText: string): Promise<number> {
    const card = this.getCardByText(cardText);
    const href = await card.getAttribute('href');
    
    if (!href) {
      throw new Error(`Card "${cardText}" has no href`);
    }
    
    // Получаем полный URL
    let url = href;
    if (!href.startsWith('http')) {
      const baseUrl = this.page.url();
      url = new URL(href, baseUrl).toString();
    }
    
    // Делаем запрос с таймаутом и обработкой редиректов
    const response = await this.page.request.get(url, {
      timeout: 15000,
      maxRedirects: 10,
    });
    return response.status();
  }

  /**
   * Наводит курсор на карточку
   * @param cardText - текст на карточке
   */
  async hoverCard(cardText: string): Promise<void> {
    const card = this.getCardByText(cardText);
    await card.hover();
  }

  /**
   * Прокручивает страницу к карусели
   */
  async scrollToCarousel(): Promise<void> {
    const heading = this.page.getByText('Спокойствие в дороге и на парковке');
    await heading.scrollIntoViewIfNeeded();
  }
}
