import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object для блока стоимости запчастей на странице КАСКО
 *
 * Инкапсулирует элементы блока и действия с ними:
 * - Выпадающие списки марок/моделей
 * - Схема автомобиля с интерактивными точками деталей
 * - График изменения цены
 * - Кнопка «Перейти к расчету»
 */
export class KaskoSparePartsCostPage {
  readonly page: Page;

  // Корневой контейнер блока
  readonly section: Locator;

  // Заголовок блока
  readonly heading: Locator;

  // Выпадающие списки
  readonly brandDropdown: Locator;
  readonly modelDropdown: Locator;
  readonly brandValue: Locator;
  readonly modelValue: Locator;

  // Схема автомобиля
  readonly carImage: Locator;
  readonly detailDots: Locator;

  // График
  readonly chartBlock: Locator;
  readonly chartTitle: Locator;
  readonly chartSubtitle: Locator;
  // Средняя цена полиса
  readonly cascoPrice: Locator;
  readonly cascoPriceDescription: Locator;

  // Кнопка «Перейти к расчету»
  readonly submitButton: Locator;

  // Калькулятор (цель скролла)
  readonly calculatorSection: Locator;

  private readonly BASE_PATH = '/auto/ekasko';
  private readonly DEFAULT_TIMEOUT = 10000;

  constructor(page: Page) {
    this.page = page;

    this.section = page.locator('section.section-cost-parts-casco');
    this.heading = this.section.locator('p.section-title');

    // Выпадающие списки (внутри секции)
    const selectGroups = this.section.locator('.select-group');
    this.brandDropdown = selectGroups.first().locator('div.multiselect');
    this.modelDropdown = selectGroups.nth(1).locator('div.multiselect');
    this.brandValue = selectGroups.first().locator('span.multiselect__single');
    this.modelValue = selectGroups.nth(1).locator('span.multiselect__single');

    // Схема автомобиля
    this.carImage = this.section.locator('.car-block img');
    this.detailDots = this.section.locator('button.dot-wrapper');

    // График
    this.chartBlock = this.section.locator('.price-chart-block');
    this.chartTitle = this.section.locator('p.chart-title');
    this.chartSubtitle = this.section.locator('p.chart-subtitle');
    // Цена полиса
    this.cascoPrice = this.section.locator('.casco-price p.price');
    this.cascoPriceDescription = this.section.locator('.casco-price p.description');

    // Кнопка
    this.submitButton = this.section.locator('.action-btn button.action-item');

    // Калькулятор
    this.calculatorSection = page.locator('section#calc');
  }

  // ============ Навигация ============

  async goto(): Promise<void> {
    await this.page.goto(this.BASE_PATH, { waitUntil: 'domcontentloaded' });
  }

  async scrollToBlock(): Promise<void> {
    await this.section.scrollIntoViewIfNeeded();
  }

  // ============ Выпадающие списки ============

  /**
   * Открывает дропдаун и ждёт появления выпадающего списка опций.
   * Список рендерится вне секции (floating, appended to body).
   */
  private async openDropdownAndWaitOptions(dropdown: Locator): Promise<void> {
    await dropdown.scrollIntoViewIfNeeded();
    await dropdown.click();
    const wrapper = this.page.locator('.multiselect__content-wrapper').first();
    // Ждём появления контейнера с опциями (рендерится глобально в body)
    await wrapper.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT }).catch(async () => {
      // Повторный клик, если дропдаун не открылся
      await dropdown.click();
      await wrapper.waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT });
    });
  }

  /**
   * Закрывает открытый дропдаун кликом по заголовку секции
   */
  private async closeDropdown(): Promise<void> {
    await this.heading.click({ force: true });
    await this.page.locator('.multiselect__content-wrapper').first().waitFor({
      state: 'hidden',
      timeout: 5000,
    }).catch(() => { /* может уже быть скрыт */ });
  }

  async selectBrand(brand: string): Promise<void> {
    await this.ensureDropdownsClosed();
    await this.openDropdownAndWaitOptions(this.brandDropdown);
    await this.clickDropdownOption(brand);
    await expect(this.brandValue).toHaveText(brand, { timeout: this.DEFAULT_TIMEOUT });
  }

  async selectModel(model: string): Promise<void> {
    await this.ensureDropdownsClosed();
    await this.openDropdownAndWaitOptions(this.modelDropdown);
    await this.clickDropdownOption(model);
    await expect(this.modelValue).toHaveText(model, { timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Кликает по опции в открытом дропдауне через evaluate для надёжности
   */
  private async clickDropdownOption(text: string): Promise<void> {
    const option = this.page.locator(
      '.multiselect__content-wrapper .multiselect__element .multiselect__option',
      { hasText: text },
    ).first();
    await option.click();
  }

  /**
   * Закрывает все открытые дропдауны перед новым взаимодействием
   */
  private async ensureDropdownsClosed(): Promise<void> {
    const isOpen = await this.page.locator('.multiselect__content-wrapper').first().isVisible().catch(() => false);
    if (isOpen) {
      await this.closeDropdown();
    }
  }

  async selectBrandAndModel(brand: string, model: string): Promise<void> {
    await this.selectBrand(brand);
    await this.selectModel(model);
  }

  async getBrandDropdownOptions(): Promise<string[]> {
    await this.openDropdownAndWaitOptions(this.brandDropdown);
    const texts = await this.getVisibleDropdownTexts();
    await this.closeDropdown();
    return texts;
  }

  async getModelDropdownOptions(): Promise<string[]> {
    await this.openDropdownAndWaitOptions(this.modelDropdown);
    const texts = await this.getVisibleDropdownTexts();
    await this.closeDropdown();
    return texts;
  }

  /**
   * Читает тексты опций из видимого dropdown.
   * Wrapper рендерится вне секции (floating), поэтому используем глобальный локатор.
   * Ждём появления первой опции, затем собираем все тексты.
   */
  private async getVisibleDropdownTexts(): Promise<string[]> {
    const optionsLocator = this.page.locator(
      '.multiselect__content-wrapper .multiselect__element .multiselect__option span',
    );
    // Ждём, пока появится хотя бы одна опция
    await optionsLocator.first().waitFor({ state: 'visible', timeout: this.DEFAULT_TIMEOUT });
    const texts = await optionsLocator.allTextContents();
    return texts.map((t) => t.trim()).filter((t) => t.length > 0 && t !== 'Ничего не найдено');
  }

  // ============ Точки деталей ============

  getDetailDot(partName: string): Locator {
    return this.detailDots.filter({ hasText: partName });
  }

  async clickDetailDot(partName: string): Promise<void> {
    const dot = this.getDetailDot(partName);
    await dot.click();
    // Ждём обновления подзаголовка графика
    await expect(this.chartSubtitle).toContainText(partName, { timeout: this.DEFAULT_TIMEOUT });
  }

  async getDetailDotNames(): Promise<string[]> {
    const tooltips = this.section.locator('button.dot-wrapper span.tooltip');
    return tooltips.allTextContents();
  }

  // ============ График (SVG) ============

  /**
   * SVG содержит 5 text-элементов:
   * - svg-text-secondary[0]: дата начала (12.2024)
   * - svg-text-secondary[1]: дата конца (12.2025)
   * - svg-text-primary[0]: начальная цена (64 747 ₽)
   * - svg-text-primary[1]: конечная цена (68 632 ₽)
   * - svg-text-primary[2]: процент изменения (6%)
   */
  async getChartStartPrice(): Promise<string> {
    const texts = this.chartBlock.locator('svg text.svg-text-primary');
    return ((await texts.first().textContent()) ?? '').trim();
  }

  async getChartEndPrice(): Promise<string> {
    const texts = this.chartBlock.locator('svg text.svg-text-primary');
    return ((await texts.nth(1).textContent()) ?? '').trim();
  }

  async getChartPercentage(): Promise<string> {
    const texts = this.chartBlock.locator('svg text.svg-text-primary');
    if ((await texts.count()) < 3) return '';
    return ((await texts.nth(2).textContent()) ?? '').trim();
  }

  async getChartDates(): Promise<{ start: string; end: string }> {
    const texts = this.chartBlock.locator('svg text.svg-text-secondary');
    const start = ((await texts.first().textContent()) ?? '').trim();
    const end = ((await texts.nth(1).textContent()) ?? '').trim();
    return { start, end };
  }

  // ============ Кнопка ============

  async clickSubmitButton(): Promise<void> {
    await this.submitButton.click();
  }

  async isCalculatorInViewport(): Promise<boolean> {
    return this.calculatorSection.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top >= -100 && rect.top <= window.innerHeight;
    });
  }

  // ============ Проверки видимости ============

  async expectBlockVisible(): Promise<void> {
    await expect(this.section).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.heading).toBeVisible();
  }

  async expectDropdownsVisible(): Promise<void> {
    await expect(this.brandDropdown).toBeVisible();
    await expect(this.modelDropdown).toBeVisible();
  }

  async expectCarImageVisible(): Promise<void> {
    await expect(this.carImage).toBeVisible();
  }

  async expectChartBlockVisible(): Promise<void> {
    await expect(this.chartBlock).toBeVisible();
  }

  async expectSubmitButtonVisible(): Promise<void> {
    await expect(this.submitButton).toBeVisible();
    await expect(this.submitButton).toContainText('Перейти к расчету');
  }

  async expectCascoPriceVisible(): Promise<void> {
    await expect(this.cascoPrice).toBeVisible();
    await expect(this.cascoPriceDescription).toContainText('Средняя цена полиса КАСКО');
  }
}
