import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class FeedbackPage extends BasePage {
  private emailInput?: Locator;
  private getCodeButton?: Locator;
  private codeInput?: Locator;
  private confirmButton?: Locator;
  public formFields: Locator;
  private topicSelect?: Locator;
  private submitButton?: Locator;

  constructor(page: Page) {
    super(page);
    this.formFields = page.locator('input, select, textarea');
  }

  private async getEmailInput(): Promise<Locator> {
    if (!this.emailInput) {
      this.emailInput = await this.smartLocator('emailInput', [
        'input[type="email"]',
        'input[name*="email" i]',
        'input[id*="email" i]',
        'input[placeholder*="email" i]',
      ]);
    }
    return this.emailInput;
  }

  private async getGetCodeButton(): Promise<Locator> {
    if (!this.getCodeButton) {
      this.getCodeButton = await this.smartLocator('getCodeButton', [
        'button:has-text("Получить")',
        'button:has-text("получить")',
        '[aria-label*="получить код" i]',
        'button[class*="get-code"]',
      ]);
    }
    return this.getCodeButton;
  }

  private async getCodeInput(): Promise<Locator> {
    if (!this.codeInput) {
      this.codeInput = await this.smartLocator('codeInput', [
        'input[name*="code" i]',
        'input[id*="code" i]',
        'input[placeholder*="код" i]',
      ]);
    }
    return this.codeInput;
  }

  async fillEmail(email: string): Promise<void> {
    const emailInput = await this.getEmailInput();
    await emailInput.fill(email);
  }

  async clickGetCode(): Promise<void> {
    const getCodeButton = await this.getGetCodeButton();
    await getCodeButton.click();
  }

  async fillCode(code: string): Promise<void> {
    const codeInput = await this.getCodeInput();
    await codeInput.fill(code);
  }

  async clickConfirm(): Promise<void> {
    if (!this.confirmButton) {
      this.confirmButton = await this.smartLocator('confirmButton', [
        'button:has-text("Подтвердить")',
        'button:has-text("подтвердить")',
        'button[type="submit"]',
      ]);
    }
    await this.confirmButton.click();
  }

  async openDropdown(dropdownSelector: string): Promise<void> {
    const dropdown = this.page.locator(dropdownSelector).first();
    if (await dropdown.count() > 0) {
      await dropdown.click();
      await this.page.waitForTimeout(500);
    }
  }
}

