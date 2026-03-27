import { test as base, expect, Page, Locator } from '@playwright/test';
import { MainPage } from '../pages/MainPage';
import { ClinicMapPage } from '../pages/ClinicMapPage';
import { SupportPage } from '../pages/SupportPage';
import { ChatbotPage } from '../pages/ChatbotPage';
import { MainCarouselPage } from '../pages/MainCarouselPage';
import { OsagoReviewsPage } from '../pages/OsagoReviewsPage';
import { KaskoSparePartsCostPage } from '../pages/KaskoSparePartsCostPage';
import { NetworkError } from '../types';

// ============ Custom Fixtures ============

/**
 * Расширенные fixtures для тестов
 */
type CustomFixtures = {
  /** Page Object для главной страницы */
  mainPage: MainPage;
  /** Page Object для карты клиник */
  clinicMapPage: ClinicMapPage;
  /** Page Object для страницы поддержки */
  supportPage: SupportPage;
  /** Page Object для чат-бота */
  chatbotPage: ChatbotPage;
  /** Page Object для карусели */
  carouselPage: MainCarouselPage;
  /** Page Object для ОСАГО отзывов */
  osagoReviewsPage: OsagoReviewsPage;
  /** Page Object для блока стоимости запчастей КАСКО */
  kaskoSparePartsCostPage: KaskoSparePartsCostPage;
  /** Монитор сетевых ошибок */
  networkMonitor: NetworkMonitor;
};

/**
 * Монитор сетевых ошибок
 */
class NetworkMonitor {
  private errors: NetworkError[] = [];
  private isMonitoring = false;
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Начинает мониторинг сетевых ошибок
   */
  start(): void {
    if (!this.isMonitoring) {
      this.page.on('response', this.handler);
      this.isMonitoring = true;
    }
  }

  /**
   * Останавливает мониторинг
   */
  stop(): void {
    if (this.isMonitoring) {
      this.page.off('response', this.handler);
      this.isMonitoring = false;
    }
  }

  /**
   * Получает список ошибок
   */
  getErrors(): NetworkError[] {
    return [...this.errors];
  }

  /**
   * Очищает список ошибок
   */
  clear(): void {
    this.errors.length = 0;
  }

  /**
   * Проверяет, что нет ошибок 4xx и 5xx
   */
  expectNoErrors(): void {
    const errors = this.getErrors();
    if (errors.length > 0) {
      const errorMessages = errors.map(e => `${e.status}: ${e.url}`).join('\n');
      throw new Error(`Обнаружены сетевые ошибки:\n${errorMessages}`);
    }
  }

  private handler = (response: { status: () => number; url: () => string }) => {
    const status = response.status();
    if (status >= 400) {
      this.errors.push({ status, url: response.url() });
    }
  };
}

/**
 * Расширенный тест с custom fixtures
 */
export const test = base.extend<CustomFixtures>({
  // Page Objects
  mainPage: async ({ page }, use) => {
    const mainPage = new MainPage(page);
    await use(mainPage);
  },

  clinicMapPage: async ({ page }, use) => {
    const clinicMapPage = new ClinicMapPage(page);
    await use(clinicMapPage);
  },

  supportPage: async ({ page }, use) => {
    const supportPage = new SupportPage(page);
    await use(supportPage);
  },

  chatbotPage: async ({ page }, use) => {
    const chatbotPage = new ChatbotPage(page);
    await use(chatbotPage);
  },

  carouselPage: async ({ page }, use) => {
    const carouselPage = new MainCarouselPage(page);
    await use(carouselPage);
  },

  osagoReviewsPage: async ({ page }, use) => {
    const osagoReviewsPage = new OsagoReviewsPage(page);
    await use(osagoReviewsPage);
  },

  kaskoSparePartsCostPage: async ({ page }, use) => {
    const kaskoSparePartsCostPage = new KaskoSparePartsCostPage(page);
    await use(kaskoSparePartsCostPage);
  },

  // Network Monitor
  networkMonitor: async ({ page }, use) => {
    const monitor = new NetworkMonitor(page);
    monitor.start();
    await use(monitor);
    monitor.stop();
  },
});

// ============ Custom Matchers ============

/**
 * Проверяет, что элемент имеет hover-эффект
 */
expect.extend({
  async toHaveHoverEffect(locator: Locator) {
    const page = locator.page();
    
    // Получаем начальные стили
    const initialStyles = await locator.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        backgroundColor: computed.backgroundColor,
        transform: computed.transform,
        opacity: computed.opacity,
        color: computed.color,
        cursor: computed.cursor,
      };
    });

    // Наводим курсор
    await locator.hover();
    await page.waitForTimeout(300);

    // Получаем стили после hover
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
      initialStyles.color !== hoverStyles.color ||
      hoverStyles.cursor === 'pointer';

    return {
      pass: hasEffect,
      message: () =>
        hasEffect
          ? `Expected element not to have hover effect`
          : `Expected element to have hover effect, but styles did not change`,
    };
  },

  /**
   * Проверяет, что цвет элемента красный
   */
  async toHaveRedColor(locator: Locator) {
    const color = await locator.evaluate((el) => {
      return window.getComputedStyle(el).color;
    });

    const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    let isRed = false;

    if (rgbMatch) {
      const [, r, g, b] = rgbMatch.map(Number);
      isRed = r > g && r > b && r > 100;
    }

    return {
      pass: isRed,
      message: () =>
        isRed
          ? `Expected element not to have red color, but got ${color}`
          : `Expected element to have red color, but got ${color}`,
    };
  },

  /**
   * Проверяет, что элемент кликабелен (enabled + pointer cursor)
   */
  async toBeClickable(locator: Locator) {
    const isEnabled = await locator.isEnabled();
    const cursor = await locator.evaluate((el) => {
      return window.getComputedStyle(el).cursor;
    });
    const hasHref = await locator.getAttribute('href');
    
    const isClickable = isEnabled && (cursor === 'pointer' || hasHref !== null);

    return {
      pass: isClickable,
      message: () =>
        isClickable
          ? `Expected element not to be clickable`
          : `Expected element to be clickable (enabled: ${isEnabled}, cursor: ${cursor}, href: ${hasHref})`,
    };
  },
});

// ============ Type Declarations ============

declare global {
  namespace PlaywrightTest {
    interface Matchers<R> {
      toHaveHoverEffect(): Promise<R>;
      toHaveRedColor(): Promise<R>;
      toBeClickable(): Promise<R>;
    }
  }
}

// Re-export expect
export { expect };
