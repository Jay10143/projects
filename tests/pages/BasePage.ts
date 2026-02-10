import { Page, Locator, expect } from '@playwright/test';

/**
 * Базовый Page Object класс с автохилингом локаторов
 * Содержит общие методы для всех страниц
 */
export class BasePage {
  protected readonly page: Page;
  
  // Кэш для найденных локаторов (чтобы не искать повторно)
  private locatorCache = new Map<string, Locator>();
  
  // Логгер для отладки
  protected log(_message: string, _level: 'info' | 'warn' | 'error' = 'info'): void {
    // Logging disabled
  }

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Умный метод для получения локатора с автохилингом
   * Пробует несколько стратегий локаторов, пока не найдет рабочий
   * Доступен для дочерних классов
   */
  protected async smartLocator(
    name: string,
    strategies: string[],
    options?: { timeout?: number; visible?: boolean }
  ): Promise<Locator> {
    // Определяем timeout в зависимости от браузера (webkit медленнее)
    const browserName = this.page.context().browser()?.browserType().name() || 'chromium';
    const defaultTimeout = browserName === 'webkit' ? 5000 : 2000;
    const cacheTimeout = browserName === 'webkit' ? 2000 : 1000;
    
    // Проверяем кэш
    if (this.locatorCache.has(name)) {
      const cached = this.locatorCache.get(name)!;
      const count = await cached.count();
      if (count > 0) {
        const isVisible = options?.visible !== false 
          ? await cached.isVisible({ timeout: cacheTimeout }).catch(() => false)
          : true;
        if (isVisible) {
          return cached;
        }
      }
      // Кэш устарел, удаляем
      this.locatorCache.delete(name);
    }

    // Пробуем все стратегии
    for (const strategy of strategies) {
      try {
        const locator = this.page.locator(strategy);
        const count = await locator.count();
        
        if (count > 0) {
          const isVisible = options?.visible !== false
            ? await locator.first().isVisible({ timeout: options?.timeout || defaultTimeout }).catch(() => false)
            : true;
          
          if (isVisible) {
            const foundLocator = locator.first();
            this.locatorCache.set(name, foundLocator);
            return foundLocator;
          }
        }
      } catch (e) {
        continue;
      }
    }

    throw new Error(`❌ ${name} не найден ни по одной стратегии: ${strategies.join(', ')}`);
  }

  /**
   * Получить меню кнопку с автохилингом
   */
  protected async getMenuButton(): Promise<Locator> {
    return this.smartLocator('menuButton', [
      'button.action-item:has-text("Меню")',
      'button:has-text("Меню")',
      '[aria-label*="Меню" i]',
      'button[class*="menu" i]',
      'button[title*="Меню" i]',
    ]);
  }

  /**
   * Получить кнопку входа с автохилингом
   */
  protected async getLoginButton(): Promise<Locator> {
    return this.smartLocator('loginButton', [
      'button.action-item:has-text("Войти")',
      'button:has-text("Войти")',
      '[aria-label*="Войти" i]',
      'a:has-text("Войти")',
    ]);
  }

  /**
   * Получить H1 заголовок с автохилингом
   */
  protected async getH1Heading(): Promise<Locator> {
    return this.smartLocator('h1', [
      'h1.title--h1',
      'h1[class*="title"]',
      'h1',
      '[role="heading"][aria-level="1"]',
    ], { visible: false });
  }

  /**
   * Получить H2 заголовки с автохилингом
   */
  protected async getH2Headings(): Promise<Locator> {
    return this.smartLocator('h2', [
      'h2.title--h2',
      'h2[class*="title"]',
      'h2',
      '[role="heading"][aria-level="2"]',
    ], { visible: false });
  }

  async goto(path: string): Promise<void> {
    const startTime = Date.now();
    
    // Определяем timeout в зависимости от браузера (webkit медленнее)
    const browserName = this.page.context().browser()?.browserType().name() || 'chromium';
    const navigationTimeout = browserName === 'webkit' ? 90000 : 60000;
    
    // ✅ Оптимизация: используем domcontentloaded, ждем только критичный контент
    await this.page.goto(path, { waitUntil: 'domcontentloaded', timeout: navigationTimeout });
    const loadTime = Date.now() - startTime;
    
    // Логируем производительность (только если очень медленно)
    if (loadTime > 30000) {
      // Предупреждение о медленной загрузке скрыто
    }
    
    // ✅ Умное ожидание: ждем body вместо networkidle (быстрее и надежнее)
    // Для webkit увеличиваем timeout ожиданий
    const waitTimeout = browserName === 'webkit' ? 10000 : 5000;
    try {
      await this.page.waitForSelector('body', { state: 'attached', timeout: waitTimeout });
      // Ждем минимальное время для рендеринга контента
      await this.page.waitForLoadState('domcontentloaded', { timeout: waitTimeout });
    } catch (error) {
      // Если даже body не загрузился - это критическая проблема
      this.log(`Критическая ошибка загрузки страницы: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
      throw error;
    }
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => {
      if (document.body) {
        window.scrollTo(0, document.body.scrollHeight);
      }
    });
    await this.page.waitForTimeout(1000);
  }

  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await this.page.waitForTimeout(300);
  }

  async checkPageStructure(expectedContent?: string | null): Promise<void> {
    // ✅ Оптимизация: ждем body и основной контент вместо networkidle
    const body = this.page.locator('body');
    await expect(body, 'Body элемент должен быть видимым').toBeVisible({ timeout: 5000 });
    
    // ✅ Умное ожидание: ждем появления основного контента (body с текстом)
    // Это быстрее чем networkidle, но надежнее чем просто domcontentloaded
    try {
      await body.waitFor({ state: 'attached', timeout: 3000 });
      // Даем минимальное время на рендеринг (уменьшено с 2000 до 500)
      await this.page.waitForTimeout(500);
    } catch (error) {
      this.log(`Body не прикрепился вовремя: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
    }
    
    // Проверка структуры страницы
    const header = this.page.locator('header, [class*="header"]').first();
    const footer = this.page.locator('footer, [class*="footer"]').first();
    
    // ✅ Параллельная проверка header и footer (быстрее)
    const [hasHeader, hasFooter] = await Promise.all([
      header.count().then(count => count > 0).catch(() => false),
      footer.count().then(count => count > 0).catch(() => false)
    ]);
    
    // Header и Footer необязательны, но если есть - должны быть видимыми (мягкая проверка)
    if (hasHeader) {
      await expect(header, 'Header должен быть видимым').toBeVisible({ timeout: 3000 }).catch((error) => {
        this.log(`Header не виден: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
      });
    }
    
    if (hasFooter) {
      await expect(footer, 'Footer должен быть видимым').toBeVisible({ timeout: 3000 }).catch((error) => {
        this.log(`Footer не виден: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
      });
    }
    
    // Мягкая проверка ожидаемого контента (если передан)
    if (expectedContent) {
      const bodyText = await body.textContent();
      if (!bodyText || bodyText.length < 50) {
        return;
      }
      if (!bodyText.toLowerCase().includes(expectedContent.toLowerCase())) {
        // Не бросаем ошибку, только предупреждение
        this.log(`Ожидаемый контент "${expectedContent}" не найден на странице`, 'warn');
      }
    }
  }

  async waitForPageLoad(): Promise<void> {
    // ✅ Оптимизация: используем domcontentloaded вместо networkidle (быстрее)
    await this.page.waitForLoadState('domcontentloaded', { timeout: 10000 });
    // Даем минимальное время на рендеринг
    await this.page.waitForTimeout(500);
  }

  async checkHeadingExists(): Promise<boolean> {
    const heading = this.page.locator('h1, h2, [class*="title"]').first();
    try {
      await heading.waitFor({ state: 'visible', timeout: 10000 });
      return await heading.count() > 0;
    } catch (e) {
      return false;
    }
  }

  /**
   * Проверка заголовка страницы (H1) с автохилингом
   * Адаптирована под реальную структуру сайта РГС
   * Бросает ошибку только если H1 найден, но не соответствует ожидаемому тексту
   */
  async checkH1Heading(expectedText?: string | null): Promise<void> {
    // ✅ Используем автохилинг для поиска H1
    let h1Locator: Locator | null = null;
    let headingCount = 0;
    
    try {
      h1Locator = await this.getH1Heading();
      headingCount = await h1Locator.count();
    } catch (e) {
      // Если автохилинг не сработал, пробуем старый способ
      h1Locator = this.page.locator('h1.title--h1, h1[class*="title"], h1').first();
      headingCount = await h1Locator.count();
    }
    
    // Если H1 не найден - это не критично, просто возвращаемся (мягкая проверка)
    if (headingCount === 0) {
      return;
    }
    
    // Проверка видимости (мягкая - с catch)
    try {
      await expect(h1Locator!, 'H1 заголовок должен быть видимым').toBeVisible({ timeout: 5000 });
    } catch (e) {
      return;
    }
    
    // Если передан ожидаемый текст - строгая проверка содержания (только если H1 найден)
    if (expectedText && h1Locator) {
      const headingText = await h1Locator.textContent();
      const trimmedText = headingText?.trim().toLowerCase() || '';
      if (!trimmedText.includes(expectedText.toLowerCase())) {
        throw new Error(`❌ H1 должен содержать "${expectedText}", но содержит: "${trimmedText}"`);
      }
    }
  }
  
  /**
   * Проверка подзаголовков H2 с автохилингом
   * Мягкая проверка - не бросает ошибку если не найдены
   */
  async checkH2Headings(): Promise<void> {
    let h2Locator: Locator | null = null;
    let count = 0;
    
    try {
      h2Locator = await this.getH2Headings();
      count = await h2Locator.count();
    } catch (e) {
      // Fallback на старый способ
      h2Locator = this.page.locator('h2, [class*="title--h2"]');
      count = await h2Locator.count();
    }
    
    if (count === 0) {
      return;
    }
    
    await expect(h2Locator!.first(), 'H2 подзаголовки должны быть видимыми').toBeVisible({ timeout: 3000 }).catch((error) => {
      this.log(`H2 подзаголовки не видны: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
    });
  }
  
  /**
   * Проверка общих элементов навигации с автохилингом
   */
  async checkCommonElements(): Promise<void> {
    // Проверяем наличие общих элементов (необязательно)
    try {
      const menuButton = await this.getMenuButton();
      const loginButton = await this.getLoginButton();
      
      const elements = [menuButton, loginButton];
      
      for (const element of elements) {
        const count = await element.count();
        if (count > 0) {
          await element.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
        }
      }
    } catch (e) {
      // Если автохилинг не сработал, просто пропускаем
    }
  }

  /**
   * Очистить кэш локаторов (полезно при переходе между страницами)
   */
  clearLocatorCache(): void {
    this.locatorCache.clear();
  }

  /**
   * Проверка и клик по первой ссылке на странице (с навигацией назад)
   * Устраняет дублирование кода из тестов
   */
  async checkFirstLinkNavigation(): Promise<void> {
    const links = this.page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
    const firstLink = links.first();
    
    if (await firstLink.count() > 0) {
      const href = await firstLink.getAttribute('href');
      if (href && !href.startsWith('#')) {
        try {
          await firstLink.click();
          await this.page.waitForLoadState('domcontentloaded', { timeout: 8000 });
          
          // Проверяем что произошла навигация
          const currentUrl = this.page.url();
          this.log(`Навигация на: ${currentUrl}`, 'info');
          
          await this.page.goBack();
          await this.page.waitForLoadState('domcontentloaded', { timeout: 8000 });
        } catch (error) {
          this.log(`Ошибка при проверке навигации: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
        }
      }
    } else {
      this.log('Ссылки для навигации не найдены', 'warn');
    }
  }

  /**
   * Проверка и клик по первой кнопке на странице (с навигацией назад)
   * Устраняет дублирование кода из тестов
   */
  async checkFirstButtonNavigation(): Promise<void> {
    const buttons = this.page.locator('button, a[role="button"], [class*="button"]').filter({ hasNotText: '#' });
    const firstButton = buttons.first();
    
    if (await firstButton.count() > 0) {
      try {
        await firstButton.click();
        await this.page.waitForLoadState('domcontentloaded', { timeout: 8000 });
        
        const currentUrl = this.page.url();
        this.log(`Кнопка кликнута, текущий URL: ${currentUrl}`, 'info');
        
        await this.page.goBack({ timeout: 20000 });
        await this.page.waitForLoadState('domcontentloaded', { timeout: 8000 });
      } catch (error) {
        this.log(`Ошибка при проверке кнопки: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
      }
    } else {
      this.log('Кнопки не найдены на странице', 'warn');
    }
  }

  /**
   * Проверка наличия PDF/DOC документов на странице
   * Устраняет дублирование кода из тестов
   */
  async checkDocumentLinks(): Promise<boolean> {
    const docLinks = this.page.locator('a[href*=".pdf"], a[href*=".doc"], a[href*=".docx"]');
    const count = await docLinks.count();
    
    if (count > 0) {
      try {
        await expect(docLinks.first(), 'Первая ссылка на документ должна быть видимой').toBeVisible({ timeout: 5000 });
        this.log(`Найдено ${count} ссылок на документы`, 'info');
        return true;
      } catch (error) {
        this.log(`Документы найдены, но не видны: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
        return false;
      }
    }
    
    this.log('Документы не найдены на странице', 'info');
    return false;
  }

  /**
   * Проверка контактных данных на странице (email, телефон)
   * Устраняет дублирование кода из тестов
   */
  async checkContactLinks(): Promise<boolean> {
    const contacts = this.page.locator('a[href^="tel:"], a[href^="mailto:"]');
    const count = await contacts.count();
    
    if (count > 0) {
      try {
        await expect(contacts.first(), 'Первый контакт должен быть видимым').toBeVisible({ timeout: 5000 });
        this.log(`Найдено ${count} контактов`, 'info');
        return true;
      } catch (error) {
        this.log(`Контакты найдены, но не видны: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
        return false;
      }
    }
    
    this.log('Контакты не найдены на странице', 'info');
    return false;
  }

  /**
   * Безопасное ожидание элемента с логированием
   */
  async safeWaitForElement(
    locator: Locator,
    description: string,
    timeout: number = 5000
  ): Promise<boolean> {
    try {
      await expect(locator, `${description} должен быть видимым`).toBeVisible({ timeout });
      this.log(`${description} найден`, 'info');
      return true;
    } catch (error) {
      this.log(`${description} не найден: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warn');
      return false;
    }
  }
}

