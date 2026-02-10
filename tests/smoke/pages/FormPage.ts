import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object для страниц с формами
 * Локаторы основаны на реальной структуре сайта
 */
export class FormPage extends BasePage {
  private forms?: Locator;
  public formFields: Locator;
  private submitButton?: Locator;
  public errorMessages: Locator;

  constructor(page: Page) {
    super(page);
    this.formFields = page.locator('input:not([type="hidden"]), select, textarea');
    this.errorMessages = page.locator('[class*="error"], [class*="invalid"], [class*="validation"], [role="alert"]');
  }

  private async getForms(): Promise<Locator> {
    if (!this.forms) {
      this.forms = this.page.locator('form');
    }
    return this.forms;
  }


  private async getSubmitButton(): Promise<Locator> {
    if (!this.submitButton) {
      this.submitButton = await this.smartLocator('submitButton', [
        'button[type="submit"]',
        'button.action-item:has-text("Отправить")',
        'button.action-item:has-text("Проверить")',
        'button.action-item:has-text("Узнать")',
        'button.action-item:has-text("Запросить")',
        'button:has-text("Отправить")',
        'button:has-text("Проверить")',
      ]);
    }
    return this.submitButton;
  }

  async fillFirstField(value: string): Promise<void> {
    const formFields = this.formFields;
    const firstField = formFields.first();
    const count = await firstField.count();
    if (count > 0) {
      await firstField.fill(value);
      await this.page.waitForTimeout(300);
    }
  }

  async clickSubmitButton(): Promise<void> {
    const submitButton = await this.getSubmitButton();
    const count = await submitButton.count();
    if (count > 0) {
      await submitButton.click();
      await this.page.waitForTimeout(500);
    }
  }

  async checkValidationErrors(): Promise<boolean> {
    const count = await this.errorMessages.count();
    return count > 0;
  }
  
  async checkFormExists(): Promise<boolean> {
    const forms = await this.getForms();
    const count = await forms.count();
    return count > 0;
  }
}

