import { Page, Locator, expect, BrowserContext } from '@playwright/test';

/**
 * Базовый класс Page Object для всех страниц
 * 
 * Содержит общие методы и элементы, используемые на всех страницах:
 * - Методы ожидания загрузки
 * - Общие элементы (хедер, футер, лого)
 * - Утилиты для работы со страницей
 * 
 * @abstract
 */
export abstract class BasePage {
  /** Экземпляр страницы Playwright */
  readonly page: Page;
  
  /** Контекст браузера */
  readonly context: BrowserContext;
  
  // ============ Общие элементы ============
  
  /** Логотип в хедере */
  readonly logo: Locator;
  
  /** Хедер страницы */
  readonly header: Locator;
  
  /** Футер страницы */
  readonly footer: Locator;
  
  /** Кнопка принятия cookie */
  readonly cookieAcceptButton: Locator;
  
  /** Индикатор загрузки */
  readonly loadingSpinner: Locator;
  
  // ============ Константы ============
  
  /** Таймаут по умолчанию для ожидания элементов */
  protected readonly DEFAULT_TIMEOUT = 10000;
  
  /** Таймаут для навигации */
  protected readonly NAVIGATION_TIMEOUT = 30000;
  
  /** Таймаут для API запросов */
  protected readonly API_TIMEOUT = 15000;
  
  /** Базовый путь страницы (переопределяется в наследниках) */
  protected abstract readonly basePath: string;

  constructor(page: Page) {
    this.page = page;
    this.context = page.context();
    
    // Инициализация общих элементов
    this.logo = page.getByRole('link', { name: 'Логотип - Главная' });
    this.header = page.locator('header').first();
    this.footer = page.getByRole('contentinfo');
    this.cookieAcceptButton = page.getByRole('button', { name: /принять|согласен/i });
    this.loadingSpinner = page.locator('[class*="loading"], [class*="spinner"], [class*="loader"]').first();
  }

  // ============ Навигация ============

  /**
   * Открывает страницу по базовому пути
   * @param options - опции навигации
   */
  async goto(options?: { waitForLoadState?: 'load' | 'domcontentloaded' | 'networkidle' }): Promise<void> {
    const waitUntil = options?.waitForLoadState ?? 'domcontentloaded';
    await this.page.goto(this.basePath, { waitUntil });
    await this.waitForPageReady();
  }

  /**
   * Открывает страницу по произвольному пути
   * @param path - путь для навигации
   * @param options - опции навигации
   */
  async navigate(path: string, options?: { waitForLoadState?: 'load' | 'domcontentloaded' | 'networkidle' }): Promise<void> {
    const waitUntil = options?.waitForLoadState ?? 'domcontentloaded';
    await this.page.goto(path, { waitUntil });
  }

  /**
   * Перезагружает текущую страницу
   */
  async reload(): Promise<void> {
    await this.page.reload();
    await this.waitForPageReady();
  }

  /**
   * Возвращается на предыдущую страницу
   */
  async goBack(): Promise<void> {
    await this.page.goBack();
    await this.waitForPageReady();
  }

  // ============ Ожидания ============

  /**
   * Ожидает готовность страницы (переопределяется в наследниках)
   * По умолчанию ожидает видимость логотипа
   */
  async waitForPageReady(): Promise<void> {
    await expect(this.logo).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Ожидает завершения загрузки (исчезновение спиннера)
   */
  async waitForLoadingComplete(): Promise<void> {
    try {
      await this.loadingSpinner.waitFor({ state: 'hidden', timeout: this.DEFAULT_TIMEOUT });
    } catch {
      // Спиннер не появился - это нормально
    }
  }

  /**
   * Ожидает видимость элемента
   * @param locator - локатор элемента
   * @param timeout - таймаут ожидания
   */
  async waitForVisible(locator: Locator, timeout: number = this.DEFAULT_TIMEOUT): Promise<void> {
    await expect(locator).toBeVisible({ timeout });
  }

  /**
   * Ожидает скрытие элемента
   * @param locator - локатор элемента
   * @param timeout - таймаут ожидания
   */
  async waitForHidden(locator: Locator, timeout: number = this.DEFAULT_TIMEOUT): Promise<void> {
    await expect(locator).toBeHidden({ timeout });
  }

  /**
   * Ожидает появления URL, содержащего указанную строку
   * @param urlPart - часть URL
   * @param timeout - таймаут ожидания
   */
  async waitForUrlContains(urlPart: string, timeout: number = this.NAVIGATION_TIMEOUT): Promise<void> {
    await this.page.waitForURL(`**/*${urlPart}*`, { timeout });
  }

  /**
   * Ожидает сетевой запрос и возвращает ответ
   * @param urlPattern - паттерн URL
   * @param timeout - таймаут ожидания
   */
  async waitForNetworkResponse(urlPattern: string | RegExp, timeout: number = this.API_TIMEOUT) {
    return this.page.waitForResponse(
      response => typeof urlPattern === 'string' 
        ? response.url().includes(urlPattern)
        : urlPattern.test(response.url()),
      { timeout }
    );
  }

  // ============ Утилиты ============

  /**
   * Получает текущий URL страницы
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /**
   * Получает заголовок страницы
   */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /**
   * Прокручивает страницу к элементу
   * @param locator - локатор элемента
   */
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Прокручивает страницу вниз до конца
   */
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Прокручивает страницу вверх
   */
  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  /**
   * Закрывает cookie-баннер, если он отображается
   */
  async acceptCookies(): Promise<void> {
    try {
      const isVisible = await this.cookieAcceptButton.isVisible();
      if (isVisible) {
        await this.cookieAcceptButton.click();
      }
    } catch {
      // Cookie баннер не появился - это нормально
    }
  }

  /**
   * Делает скриншот страницы
   * @param name - имя файла скриншота
   */
  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  /**
   * Проверяет, что на странице нет ошибок в консоли
   * @returns массив ошибок консоли
   */
  async getConsoleErrors(): Promise<string[]> {
    const errors: string[] = [];
    this.page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    return errors;
  }

  /**
   * Ожидает и кликает на новую вкладку после действия
   * @param action - функция, вызывающая открытие новой вкладки
   * @returns новая страница
   */
  async clickAndWaitForNewTab(action: () => Promise<void>): Promise<Page> {
    const [newPage] = await Promise.all([
      this.context.waitForEvent('page'),
      action(),
    ]);
    await newPage.waitForLoadState('domcontentloaded');
    return newPage;
  }

  /**
   * Проверяет hover-эффект на элементе
   * @param locator - локатор элемента
   */
  async checkHoverEffect(locator: Locator): Promise<{ hasEffect: boolean; cursorStyle: string }> {
    const initialStyles = await locator.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        backgroundColor: computed.backgroundColor,
        transform: computed.transform,
        opacity: computed.opacity,
        color: computed.color,
      };
    });

    await locator.hover();
    await this.page.waitForTimeout(300); // Минимальное ожидание для CSS transition

    const hoverStyles = await locator.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        backgroundColor: computed.backgroundColor,
        transform: computed.transform,
        opacity: computed.opacity,
        color: computed.color,
        cursor: computed.cursor,
      };
    });

    const hasEffect = 
      initialStyles.backgroundColor !== hoverStyles.backgroundColor ||
      initialStyles.transform !== hoverStyles.transform ||
      initialStyles.opacity !== hoverStyles.opacity ||
      initialStyles.color !== hoverStyles.color;

    return { hasEffect, cursorStyle: hoverStyles.cursor };
  }

  /**
   * Устанавливает viewport для мобильной версии
   * @param device - тип устройства
   */
  async setMobileViewport(device: 'iPhone' | 'Android' = 'iPhone'): Promise<void> {
    const viewports = {
      iPhone: { width: 375, height: 812 },
      Android: { width: 360, height: 800 },
    };
    await this.page.setViewportSize(viewports[device]);
  }

  /**
   * Устанавливает viewport для десктопной версии
   */
  async setDesktopViewport(): Promise<void> {
    await this.page.setViewportSize({ width: 1920, height: 1080 });
  }

  /**
   * Проверяет HTTP статус текущей страницы
   * @returns статус код
   */
  async checkPageStatus(): Promise<number | null> {
    const response = await this.page.request.get(this.page.url());
    return response.status();
  }
}
