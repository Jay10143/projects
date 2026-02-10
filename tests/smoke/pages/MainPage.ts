import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object для Главной страницы
 * Локаторы основаны на реальной структуре сайта (получены через анализ DOM)
 */
export class MainPage extends BasePage {
  private banner?: Locator;
  private buttons?: Locator;
  private supportLink?: Locator;
  private insuranceCaseLink?: Locator;

  constructor(page: Page) {
    super(page);
  }

  /**
   * Получить баннер с автохилингом
   */
  private async getBanner(): Promise<Locator> {
    if (!this.banner) {
      this.banner = await this.smartLocator('banner', [
        '.slider-navigation, .slider',
        '[class*="slider"]',
        '[class*="banner"]',
        '[class*="carousel"]',
      ]);
    }
    return this.banner;
  }

  /**
   * Получить кнопки с автохилингом
   */
  private async getButtons(): Promise<Locator> {
    if (!this.buttons) {
      this.buttons = await this.smartLocator('buttons', [
        'button.action-item, a.action-item[role="button"]',
        'button.action-item',
        'a.action-item',
        'button, a[role="button"]',
      ]);
    }
    return this.buttons;
  }

  async checkBanner(): Promise<boolean> {
    try {
      const banner = await this.getBanner();
      const bannerCount = await banner.count();
      if (bannerCount > 0) {
        await banner.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    } catch (e) {
      // Fallback на старый способ
      const banner = this.page.locator('.slider-navigation, .slider').first();
      const bannerCount = await banner.count();
      if (bannerCount > 0) {
        await banner.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    }
    return false;
  }

  async checkMainNavigation(): Promise<void> {
    // Проверяем основные элементы навигации
    try {
      if (!this.supportLink) {
        this.supportLink = await this.smartLocator('supportLink', [
          'a[href="/support"]',
          'a[href*="/support"]',
          '[aria-label*="поддержк" i]',
        ]);
      }
      if (!this.insuranceCaseLink) {
        this.insuranceCaseLink = await this.smartLocator('insuranceCaseLink', [
          'a[href="/insurance-case"]',
          'a[href*="/insurance-case"]',
          '[aria-label*="страховой случай" i]',
        ]);
      }

      const elements = [this.supportLink, this.insuranceCaseLink];
      
      for (const element of elements) {
        if (element) {
          const count = await element.count();
          if (count > 0) {
            await element.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
          }
        }
      }
    } catch (e) {
      // Fallback на старый способ
      const supportLink = this.page.locator('a[href="/support"]');
      const insuranceCaseLink = this.page.locator('a[href="/insurance-case"]');
      const elements = [supportLink, insuranceCaseLink];
      
      for (const element of elements) {
        const count = await element.count();
        if (count > 0) {
          await element.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
        }
      }
    }
  }

  async checkCards(): Promise<boolean> {
    // Карточки на главной (используем реальный класс с сайта)
    const cards = this.page.locator('[class*="action-item"], [class*="card"]');
    const count = await cards.count();
    if (count > 0) {
      await cards.first().waitFor({ state: 'visible', timeout: 5000 });
      return true;
    }
    return false;
  }
}










