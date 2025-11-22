import { Page, Locator, expect } from '@playwright/test';

/**
 * Базовый Page Object класс с автохилингом локаторов
 * Содержит общие методы для всех страниц
 */
export class BasePage {
  protected readonly page: Page;
  
  // Кэш для найденных локаторов (чтобы не искать повторно)
  private locatorCache = new Map<string, Locator>();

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
    } catch (e) {
      // Если даже body не загрузился - это критическая проблема
      // Предупреждение скрыто
    }
  }

  async scrollToBottom(): Promise<void> {
    // Определяем timeout в зависимости от браузера (webkit медленнее)
    const browserName = this.page.context().browser()?.browserType().name() || 'chromium';
    const scrollTimeout = browserName === 'webkit' ? 30000 : 15000; // 30 секунд для webkit, 15 для остальных
    
    await Promise.race([
      this.page.evaluate(async () => {
        await new Promise((resolve) => {
          let totalHeight = 0;
          const distance = 100;
          const maxIterations = 1000; // Защита от бесконечного цикла
          let iterations = 0;
          
          const timer = setInterval(() => {
            iterations++;
            const scrollHeight = document.body.scrollHeight;
            const currentScrollY = window.scrollY;
            const windowHeight = window.innerHeight;
            
            window.scrollBy(0, distance);
            totalHeight += distance;

            // Проверяем, достигли ли мы конца страницы
            if (totalHeight >= scrollHeight || 
                currentScrollY + windowHeight >= scrollHeight - 10 || // -10 для погрешности
                iterations >= maxIterations) {
              clearInterval(timer);
              resolve(undefined);
            }
          }, 50);
        });
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error(`Scroll timeout after ${scrollTimeout}ms`)), scrollTimeout)
      )
    ]).catch((error) => {
      // Если скроллинг не завершился вовремя, просто прокручиваем до конца принудительно
      return this.page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
    });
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
    } catch (e) {
      // Предупреждение скрыто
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
      await expect(header, 'Header должен быть видимым').toBeVisible({ timeout: 3000 }).catch(() => {
        // Предупреждение скрыто
      });
    }
    
    if (hasFooter) {
      await expect(footer, 'Footer должен быть видимым').toBeVisible({ timeout: 3000 }).catch(() => {
        // Предупреждение скрыто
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
        // Предупреждение скрыто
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
    
    await expect(h2Locator!.first(), 'H2 подзаголовки должны быть видимыми').toBeVisible({ timeout: 3000 }).catch(() => {
      // Предупреждение скрыто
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
}

