import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object для страниц продуктов (ОСАГО, КАСКО и т.д.)
 * Локаторы основаны на реальной структуре сайта
 */
export class ProductPage extends BasePage {
  private mainTitle?: Locator;
  private sectionTitles?: Locator;
  public buttons: Locator;
  private calculator?: Locator;
  private inputs?: Locator;
  private licensePlateInput?: Locator;
  private slider?: Locator;

  constructor(page: Page) {
    super(page);
    this.buttons = page.locator('button.action-item, a.action-item');
  }

  private async getMainTitle(): Promise<Locator> {
    if (!this.mainTitle) {
      this.mainTitle = await this.smartLocator('mainTitle', [
        'h1.osago-hero__title',
        'h1.title--h1',
        'h1[class*="hero"]',
        'h1',
      ]);
    }
    return this.mainTitle;
  }

  private async getSectionTitles(): Promise<Locator> {
    if (!this.sectionTitles) {
      this.sectionTitles = await this.smartLocator('sectionTitles', [
        '.section-basic__title',
        'h2[class*="section"]',
        'h2[class*="title"]',
      ], { visible: false });
    }
    return this.sectionTitles;
  }

  private async getCalculator(): Promise<Locator> {
    if (!this.calculator) {
      this.calculator = await this.smartLocator('calculator', [
        '[class*="calculator"]',
        '[class*="calc"]',
        '[id*="calculator"]',
      ], { visible: false });
    }
    return this.calculator;
  }

  private async getLicensePlateInput(): Promise<Locator> {
    if (!this.licensePlateInput) {
      this.licensePlateInput = await this.smartLocator('licensePlateInput', [
        'input[placeholder*="номер" i]',
        'input[name*="number" i]',
        'input[id*="number" i]',
        'input[placeholder*="госномер" i]',
      ]);
    }
    return this.licensePlateInput;
  }

  private async getSlider(): Promise<Locator> {
    if (!this.slider) {
      this.slider = await this.smartLocator('slider', [
        '.slider',
        '[class*="slider"]',
        '[class*="carousel"]',
      ]);
    }
    return this.slider;
  }

  async checkProductTitle(): Promise<boolean> {
    try {
      const mainTitle = await this.getMainTitle();
      const count = await mainTitle.count();
      if (count > 0) {
        await mainTitle.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    } catch (e) {
      // Fallback
      const mainTitle = this.page.locator('h1.osago-hero__title, h1.title--h1').first();
      const count = await mainTitle.count();
      if (count > 0) {
        await mainTitle.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    }
    return false;
  }

  async checkCalculator(): Promise<boolean> {
    try {
      const calculator = await this.getCalculator();
      const count = await calculator.count();
      if (count > 0) {
        await calculator.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    } catch (e) {
      // Fallback
      const calculator = this.page.locator('[class*="calculator"], [class*="calc"]').first();
      const count = await calculator.count();
      if (count > 0) {
        await calculator.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    }
    return false;
  }

  async checkLicensePlateInput(): Promise<boolean> {
    try {
      const licensePlateInput = await this.getLicensePlateInput();
      const count = await licensePlateInput.count();
      if (count > 0) {
        await licensePlateInput.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    } catch (e) {
      // Fallback
      const licensePlateInput = this.page.locator('input[placeholder*="номер"], input[name*="number"]').first();
      const count = await licensePlateInput.count();
      if (count > 0) {
        await licensePlateInput.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return true;
      }
    }
    return false;
  }

  async checkSlider(): Promise<boolean> {
    try {
      const slider = await this.getSlider();
      const count = await slider.count();
      if (count > 0) {
        await slider.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
        return true;
      }
    } catch (e) {
      // Fallback
      const slider = this.page.locator('.slider').first();
      const count = await slider.count();
      if (count > 0) {
        await slider.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
        return true;
      }
    }
    return false;
  }

  async checkProductImages(): Promise<boolean> {
    // Картинки в карточках продуктов
    const images = this.page.locator('img[src*="product"], img[alt*="страхование"], img[class*="product"], img[class*="card"]');
    const count = await images.count();
    if (count > 0) {
      await images.first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      return true;
    }
    // Если не нашли специфичные - проверим любые img
    const allImages = this.page.locator('img');
    const allCount = await allImages.count();
    return allCount > 0;
  }
}

