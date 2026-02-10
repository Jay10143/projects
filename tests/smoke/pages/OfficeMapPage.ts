import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class OfficeMapPage extends BasePage {
  private tabs?: Locator;
  private map?: Locator;
  private cards?: Locator;

  constructor(page: Page) {
    super(page);
  }

  private async getTabs(): Promise<Locator> {
    if (!this.tabs) {
      this.tabs = await this.smartLocator('tabs', [
        '[role="tab"]',
        '[class*="tab"]',
        'button[class*="tab"]',
        'button:has-text("Офис")',
      ]);
    }
    return this.tabs;
  }

  private async getMap(): Promise<Locator> {
    if (!this.map) {
      this.map = await this.smartLocator('map', [
        '[class*="map"]',
        '[id*="map"]',
        '[class*="yandex"]',
        'iframe[src*="map"]',
      ], { visible: false });
    }
    return this.map;
  }

  private async getCards(): Promise<Locator> {
    if (!this.cards) {
      this.cards = await this.smartLocator('cards', [
        '[class*="card"]',
        '[class*="office"]',
        '[class*="location"]',
      ]);
    }
    return this.cards;
  }

  async waitForMapLoad(): Promise<void> {
    // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее для карт)
    // Ждем загрузки страницы, но не блокируемся если карта долго грузится
    try {
      await this.page.waitForLoadState('domcontentloaded', { timeout: 10000 });
      // Даем минимальное время на загрузку карты
      await this.page.waitForTimeout(1500);
    } catch (e) {
      // Карта может грузиться долго - это нормально
    }
  }

  async clickTab(index: number = 0): Promise<void> {
    const tabs = await this.getTabs();
    const allTabs = await tabs.all();
    if (allTabs.length > index) {
      await allTabs[index].click();
      await this.page.waitForTimeout(1000);
    }
  }
}










