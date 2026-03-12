import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object для страницы "Карта клиник клеща"
 *
 * Инкапсулирует все элементы страницы и действия с ними
 */
export class ClinicMapPage {
  readonly page: Page;

  // Основные элементы страницы
  readonly heading: Locator;
  readonly filterTrigger: Locator;
  readonly regionInput: Locator;
  readonly applyButton: Locator;
  readonly resetButton: Locator;
  readonly filterDropdown: Locator;
  readonly clinicCards: Locator;
  readonly clinicDetailBackButton: Locator;
  readonly childrenCheckbox: Locator;

  // Константы
  private readonly BASE_PATH = '/health/zashchita-ot-kleshcha';
  private readonly DEFAULT_TIMEOUT = 20000;

  constructor(page: Page) {
    this.page = page;

    // Инициализация локаторов
    this.heading = page.getByRole('heading', {
      name: 'Список организаций для получения медицинской помощи',
    });
    // Кнопка открытия фильтров
    this.filterTrigger = page.locator('#filter-trigger');
    // Поле ввода региона
    this.regionInput = page.getByRole('textbox', { name: 'Ваш регион' });
    // Кнопки в dropdown фильтров
    this.applyButton = page.getByRole('button', { name: 'Применить' });
    this.resetButton = page.getByRole('button', { name: 'Cбросить' });
    // Dropdown фильтров - появляется внутри #filter-trigger
    this.filterDropdown = page.locator('#filter-popup, .popup-tooltip-absolute');
    // Карточки клиник
    this.clinicCards = page.locator('.card-clinic');
    // Кнопка закрытия детальной панели (появляется когда панель открыта)
    this.clinicDetailBackButton = page.locator('.backward-block');
    // Чекбокс "Подходит для детей"
    this.childrenCheckbox = page.getByText('Подходит для детей');
  }

  /**
   * Открывает страницу карты клиник и ждёт загрузки списка
   */
  async goto(): Promise<void> {
    // waitUntil: 'domcontentloaded' — Safari может не завершить load из-за тяжёлых ресурсов
    await this.page.goto(this.BASE_PATH, { waitUntil: 'domcontentloaded' });
    await expect(this.heading).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    // Ждём появления хотя бы одной карточки клиники (загрузка из API)
    await expect(this.clinicCards.first()).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Открывает dropdown фильтров и ждёт его появления
   */
  async openFilters(): Promise<void> {
    await expect(this.filterTrigger).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await this.filterTrigger.click();
    // Ждём появления dropdown с текстом "Услуги"
    await expect(this.filterDropdown.getByText('Услуги', { exact: true })).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Выбирает фильтр услуги по названию
   */
  async selectServiceFilter(serviceName: string): Promise<void> {
    // Ищем элемент с текстом услуги внутри dropdown
    const serviceItem = this.filterDropdown.getByText(serviceName, { exact: true });
    await expect(serviceItem).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await serviceItem.click();
  }

  /**
   * Выбирает фильтр категории возраста
   */
  async selectCategoryFilter(categoryName: string): Promise<void> {
    // Ищем элемент с текстом категории внутри dropdown
    const categoryItem = this.filterDropdown.getByText(categoryName, { exact: true });
    await expect(categoryItem).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await categoryItem.click();
  }

  /**
   * Применяет выбранные фильтры и ждёт обновления списка
   */
  async applyFilters(): Promise<void> {
    await this.applyButton.click();
    // Ждём закрытия dropdown (кнопка "Применить" исчезает)
    await expect(this.applyButton).toBeHidden({ timeout: this.DEFAULT_TIMEOUT });
    // Ждём обновления списка клиник (перезагрузка из API)
    await expect(this.clinicCards.first()).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Сбрасывает все фильтры
   */
  async resetFilters(): Promise<void> {
    await this.resetButton.click();
  }

  /**
   * Выбирает регион через поле поиска
   */
  async selectRegion(query: string, regionName: string): Promise<void> {
    // Кликаем на поле ввода региона
    await expect(this.regionInput).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await this.regionInput.click();
    // Вводим текст для поиска
    await this.regionInput.fill(query);
    // Ждём появления dropdown с вариантами (API-запрос) и кликаем на нужный
    const regionOption = this.page.getByText(regionName, { exact: true });
    await expect(regionOption).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await regionOption.click();
    // Ждём обновления списка клиник (перезагрузка из API)
    await expect(this.clinicCards.first()).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    // Даём время на стабилизацию списка после API-запроса (Safari загружает медленнее)
    await this.page.waitForTimeout(1000);
  }

  /**
   * Выбирает первую клинику из списка
   */
  async selectFirstClinic(): Promise<void> {
    await expect(this.clinicCards.first()).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await this.clinicCards.first().click();
    // Ждём появления детальной панели (по кнопке закрытия)
    await expect(this.clinicDetailBackButton).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет наличие услуги в карточке клиники
   */
  async expectServiceInCard(serviceName: string): Promise<void> {
    // Ищем услугу внутри детальной панели (не по всей странице, чтобы избежать ложных совпадений с FAQ)
    const detailPanel = this.page.locator('.backward-block').locator('..');
    const serviceText = detailPanel.getByText(serviceName, { exact: true });
    await expect(serviceText).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет наличие категории в карточке клиники
   */
  async expectCategoryInCard(categoryPattern: string | RegExp): Promise<void> {
    // Бейджи категорий отображаются в верхней части детальной панели
    const badge = this.page.getByText(categoryPattern);
    await expect(badge.first()).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет наличие секции в карточке клиники
   */
  async expectSectionInCard(sectionName: string): Promise<void> {
    const section = this.page.getByText(sectionName, { exact: true });
    await expect(section).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет наличие текста в карточке клиники
   */
  async expectTextInCard(text: string | RegExp): Promise<void> {
    const textLocator = this.page.getByText(text);
    await expect(textLocator).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Возвращает количество клиник в списке
   */
  async getClinicCount(): Promise<number> {
    await expect(this.clinicCards.first()).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    return await this.clinicCards.count();
  }

  /**
   * Закрывает детальную панель клиники
   */
  async closeClinicDetail(): Promise<void> {
    await this.clinicDetailBackButton.click();
    await expect(this.clinicDetailBackButton).toBeHidden({ timeout: this.DEFAULT_TIMEOUT });
  }
}
