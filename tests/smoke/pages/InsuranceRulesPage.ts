import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class InsuranceRulesPage extends BasePage {
  private dropdown?: Locator;
  private clearButton?: Locator;
  private documentLinks?: Locator;

  constructor(page: Page) {
    super(page);
  }

  private async getDropdown(): Promise<Locator> {
    if (!this.dropdown) {
      this.dropdown = await this.smartLocator('dropdown', [
        'select',
        '[role="combobox"]',
        '[class*="select"]',
        'select[name]',
      ]);
    }
    return this.dropdown;
  }

  private async getClearButton(): Promise<Locator> {
    if (!this.clearButton) {
      this.clearButton = await this.smartLocator('clearButton', [
        '[aria-label*="очистить" i]',
        'button:has-text("×")',
        '[class*="clear"]',
        'button[title*="очистить" i]',
      ]);
    }
    return this.clearButton;
  }

  private async getDocumentLinks(): Promise<Locator> {
    if (!this.documentLinks) {
      this.documentLinks = this.page.locator('a[href*=".pdf"], a[href*=".doc"], a[href*=".docx"]');
    }
    return this.documentLinks;
  }

  async selectFirstOption(): Promise<void> {
    const dropdown = await this.getDropdown();
    if (await dropdown.count() > 0) {
      try {
        await dropdown.selectOption({ index: 1 });
        await this.page.waitForTimeout(1000);
      } catch (e) {
        await dropdown.click();
        await this.page.waitForTimeout(500);
        const options = this.page.locator('[role="option"], option');
        if (await options.count() > 1) {
          await options.nth(1).click();
        }
      }
    }
  }

  async clearFilter(): Promise<void> {
    try {
      const clearButton = await this.getClearButton();
      if (await clearButton.count() > 0) {
        await clearButton.click();
        await this.page.waitForTimeout(500);
      }
    } catch (e) {
      // Кнопка очистки не найдена - это не критично, просто пропускаем
    }
  }
}

