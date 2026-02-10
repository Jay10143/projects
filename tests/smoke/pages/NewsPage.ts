import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class NewsPage extends BasePage {
  private loadMoreButton?: Locator;
  private newsItems?: Locator;

  constructor(page: Page) {
    super(page);
  }

  private async getLoadMoreButton(): Promise<Locator> {
    if (!this.loadMoreButton) {
      this.loadMoreButton = await this.smartLocator('loadMoreButton', [
        'button:has-text("Загрузить")',
        'button:has-text("загрузить")',
        'a:has-text("Загрузить")',
        '[class*="load-more"]',
        '[aria-label*="загрузить" i]',
      ]);
    }
    return this.loadMoreButton;
  }

  private async getNewsItems(): Promise<Locator> {
    if (!this.newsItems) {
      this.newsItems = await this.smartLocator('newsItems', [
        '[class*="news"]',
        '[class*="article"]',
        '[class*="news-item"]',
        'article',
      ], { visible: false });
    }
    return this.newsItems;
  }

  async getNewsCount(): Promise<number> {
    const newsItems = await this.getNewsItems();
    return await newsItems.count();
  }

  async clickLoadMore(): Promise<void> {
    const loadMoreButton = await this.getLoadMoreButton();
    if (await loadMoreButton.count() > 0) {
      await loadMoreButton.click();
      await this.page.waitForTimeout(2000);
    }
  }
}










