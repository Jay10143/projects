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

  /**
   * Получить локатор выпадающего списка темы обращения
   */
  getTopicMultiselect(): Locator {
    return this.page.locator('.multiselect').first();
  }

  /**
   * Открыть выпадающий список темы обращения
   */
  async openTopicDropdown(): Promise<void> {
    const multiselect = this.getTopicMultiselect();
    await multiselect.waitFor({ state: 'visible', timeout: 10000 });
    await multiselect.click();
    // Ждем появления опций в списке (явное ожидание вместо waitForTimeout)
    await this.page.waitForSelector('span', { state: 'visible', timeout: 3000 }).catch(() => {});
  }

  /**
   * Выбрать пункт из выпадающего списка темы обращения
   * @param optionText - текст пункта для выбора
   * @param useNth - использовать nth() вместо first() (для случаев, когда несколько элементов)
   */
  async selectTopicOption(optionText: string, useNth?: number): Promise<void> {
    const optionLocator = useNth !== undefined
      ? this.page.locator('span').filter({ hasText: optionText }).nth(useNth)
      : this.page.locator('span').filter({ hasText: optionText }).first();
    
    await optionLocator.waitFor({ state: 'visible', timeout: 5000 });
    await optionLocator.click();
    // Ждем, пока список закроется после выбора (явное ожидание)
    const multiselect = this.getTopicMultiselect();
    await multiselect.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
  }

  /**
   * Получить список доступных пунктов в выпадающем списке темы обращения
   * @param expectedOptions - массив ожидаемых пунктов
   * @returns массив найденных пунктов
   */
  async getAvailableTopicOptions(expectedOptions: string[]): Promise<string[]> {
    await this.openTopicDropdown();
    
    const availableOptions: string[] = [];
    for (const expectedOption of expectedOptions) {
      const optionLocator = this.page.locator('span').filter({ hasText: expectedOption }).first();
      const isVisible = await optionLocator.isVisible({ timeout: 2000 }).catch(() => false);
      
      if (isVisible) {
        availableOptions.push(expectedOption);
      }
    }
    
    return availableOptions;
  }

  /**
   * Выбрать все пункты из выпадающего списка темы обращения
   * @param options - массив объектов с текстом пункта и опциональным nth
   */
  async selectAllTopicOptions(options: Array<{ text: string; nth?: number }>): Promise<void> {
    for (const option of options) {
      await this.openTopicDropdown();
      await this.selectTopicOption(option.text, option.nth);
    }
  }
}

