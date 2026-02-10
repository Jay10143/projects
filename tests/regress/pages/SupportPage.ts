import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object для страницы "Центр помощи"
 * 
 * Инкапсулирует элементы страницы поддержки и действия с ними
 */
export class SupportPage {
  readonly page: Page;
  
  // Основные элементы страницы
  readonly pageHeading: Locator;
  readonly supportBannerTitle: Locator;
  readonly supportBannerDescription: Locator;
  readonly chatButton: Locator;
  readonly osagoServicesButton: Locator;
  readonly personalAccountButton: Locator;
  readonly feedbackFormHeading: Locator;
  
  // Баннер "Сервисы ОСАГО"
  readonly osagoServicesTitle: Locator;
  readonly osagoServicesDescription: Locator;
  
  // Баннер "Офисы"
  readonly officesTitle: Locator;
  readonly officesDescription: Locator;
  readonly findOfficeButton: Locator;
  
  // Баннер "Агенты"
  readonly agentsTitle: Locator;
  readonly agentsDescription: Locator;
  readonly findAgentButton: Locator;
  
  // Баннер "Есть вопросы?"
  readonly feedbackTitle: Locator;
  readonly feedbackDescription: Locator;
  readonly writeRequestButton: Locator;
  
  // Константы
  private readonly BASE_PATH = '/support';

  constructor(page: Page) {
    this.page = page;
    
    // Инициализация локаторов
    this.pageHeading = page.getByRole('heading', { name: 'Центр помощи', level: 1 });
    
    // Баннер поддержки
    this.supportBannerTitle = page.getByText('Операторы поддержки на связи 24/7');
    this.supportBannerDescription = page.getByText('Переходите в личный кабинет');
    
    // Кнопки в баннере поддержки
    this.chatButton = page.getByRole('link', { name: 'Написать в чат' });
    
    // Баннер "Сервисы ОСАГО"
    this.osagoServicesTitle = page.getByText('Сервисы ОСАГО');
    this.osagoServicesDescription = page.getByText('Продлить, внести изменения');
    this.osagoServicesButton = page.getByRole('link', { name: 'Перейти' });
    
    // Баннер "Офисы"
    this.officesTitle = page.getByText('Офисы');
    this.officesDescription = page.getByText('Все отделения и режим работы на карте');
    this.findOfficeButton = page.getByRole('link', { name: 'Найти ближайший офис' });
    
    // Баннер "Агенты"
    this.agentsTitle = page.getByText('Агенты');
    this.agentsDescription = page.getByText('Поиск и подбор страхового агента');
    this.findAgentButton = page.getByRole('link', { name: 'Найти ближайшего агента' });
    
    // Баннер "Есть вопросы?"
    this.feedbackTitle = page.getByText('Есть вопросы?');
    this.feedbackDescription = page.getByText('Максимальный срок ответа');
    this.writeRequestButton = page.getByRole('link', { name: 'Написать обращение' });
    
    // Секция "Через форму обратной связи"
    this.feedbackFormHeading = page.getByRole('heading', {
      name: 'Через форму обратной связи',
      level: 2,
    });
    // Используем более точный селектор для кнопки в секции обратной связи
    this.personalAccountButton = page.locator('a[href="https://lk.rgs.ru/?login=email"]');
  }

  /**
   * Открывает страницу центра помощи
   */
  async goto(): Promise<void> {
    await this.page.goto(this.BASE_PATH);
    await expect(this.pageHeading).toBeVisible();
  }

  /**
   * Проверяет отображение баннера поддержки
   */
  async expectSupportBannerVisible(): Promise<void> {
    await expect(this.supportBannerTitle).toBeVisible();
    await expect(this.supportBannerDescription).toBeVisible();
  }

  /**
   * Проверяет, что кнопка "Написать в чат" кликабельна
   */
  async expectChatButtonClickable(): Promise<void> {
    await expect(this.chatButton).toBeVisible();
    await expect(this.chatButton).toBeEnabled();
    
    // Проверяем, что кнопка имеет корректный href
    const href = await this.chatButton.getAttribute('href');
    expect(href).toBeTruthy();
  }

  /**
   * Проверяет текст в баннере поддержки
   */
  async expectSupportBannerText(text: string): Promise<void> {
    await expect(this.page.getByText(text)).toBeVisible();
  }


  /**
   * Проверяет видимость секции "Через личный кабинет"
   */
  async expectPersonalAccountSectionVisible(): Promise<void> {
    const sectionHeading = this.page.getByRole('heading', {
      name: 'Через личный кабинет',
      level: 2,
    });
    await expect(sectionHeading).toBeVisible();
  }

  /**
   * Проверяет наличие всех основных разделов на странице
   */
  async expectAllMainSectionsVisible(): Promise<void> {
    // Проверяем заголовки основных секций
    await expect(this.page.getByRole('heading', { name: 'Через личный кабинет', level: 2 })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'В офисе и через агента', level: 2 })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'Через форму обратной связи', level: 2 })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'Другие способы связи', level: 2 })).toBeVisible();
  }

  /**
   * Кликает на кнопку "Написать в чат"
   * Примечание: это откроет новую вкладку с личным кабинетом
   */
  async clickChatButton(): Promise<void> {
    await this.chatButton.click();
  }

  /**
   * Проверяет видимость секции "Через форму обратной связи"
   */
  async expectFeedbackFormSectionVisible(): Promise<void> {
    await expect(this.feedbackFormHeading).toBeVisible();
  }


  /**
   * Кликает на кнопку "Личный кабинет" и ожидает навигации
   */
  async clickPersonalAccountButton(): Promise<void> {
    // JS-клик: Safari зависает на Playwright-клике из-за ожидания навигации на lk.rgs.ru → keycloak
    await this.personalAccountButton.evaluate(node => (node as HTMLAnchorElement).click());
  }

  /**
   * Проверяет, что кнопка "Личный кабинет" кликабельна
   */
  async expectPersonalAccountButtonClickable(): Promise<void> {
    await expect(this.personalAccountButton).toBeVisible();
    await expect(this.personalAccountButton).toBeEnabled();
  }

  // ==================== Методы для баннера "Сервисы ОСАГО" ====================

  /**
   * Проверяет видимость баннера "Сервисы ОСАГО"
   */
  async expectOsagoServicesBannerVisible(): Promise<void> {
    await expect(this.osagoServicesTitle).toBeVisible();
    await expect(this.osagoServicesDescription).toBeVisible();
  }

  /**
   * Проверяет кликабельность кнопки "Перейти" в баннере ОСАГО
   */
  async expectOsagoButtonClickable(): Promise<void> {
    await expect(this.osagoServicesButton).toBeVisible();
    await expect(this.osagoServicesButton).toBeEnabled();
  }


  /**
   * Кликает на кнопку "Перейти" в баннере ОСАГО
   * Кнопка может открывать новую вкладку или перенаправлять на текущей
   */
  async clickOsagoButton(): Promise<void> {
    // Просто кликаем, не дожидаясь навигации
    await this.osagoServicesButton.click({ timeout: 5000 });
  }

  // ==================== Методы для баннера "Офисы" ====================

  /**
   * Проверяет видимость баннера "Офисы"
   */
  async expectOfficesBannerVisible(): Promise<void> {
    await expect(this.officesTitle).toBeVisible();
    await expect(this.officesDescription).toBeVisible();
  }

  /**
   * Проверяет кликабельность кнопки "Найти ближайший офис"
   */
  async expectFindOfficeButtonClickable(): Promise<void> {
    await expect(this.findOfficeButton).toBeVisible();
    await expect(this.findOfficeButton).toBeEnabled();
  }


  /**
   * Кликает на кнопку "Найти ближайший офис"
   */
  async clickFindOfficeButton(): Promise<void> {
    await this.findOfficeButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ==================== Методы для баннера "Агенты" ====================

  /**
   * Проверяет видимость баннера "Агенты"
   */
  async expectAgentsBannerVisible(): Promise<void> {
    await expect(this.agentsTitle).toBeVisible();
    await expect(this.agentsDescription).toBeVisible();
  }

  /**
   * Проверяет кликабельность кнопки "Найти ближайшего агента"
   */
  async expectFindAgentButtonClickable(): Promise<void> {
    await expect(this.findAgentButton).toBeVisible();
    await expect(this.findAgentButton).toBeEnabled();
  }


  /**
   * Кликает на кнопку "Найти ближайшего агента"
   */
  async clickFindAgentButton(): Promise<void> {
    await this.findAgentButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ==================== Методы для баннера "Есть вопросы?" ====================

  /**
   * Проверяет видимость баннера "Есть вопросы?"
   */
  async expectFeedbackBannerVisible(): Promise<void> {
    await expect(this.feedbackTitle).toBeVisible();
    await expect(this.feedbackDescription).toBeVisible();
  }

  /**
   * Проверяет кликабельность кнопки "Написать обращение"
   */
  async expectWriteRequestButtonClickable(): Promise<void> {
    await expect(this.writeRequestButton).toBeVisible();
    await expect(this.writeRequestButton).toBeEnabled();
  }


  /**
   * Кликает на кнопку "Написать обращение"
   */
  async clickWriteRequestButton(): Promise<void> {
    await this.writeRequestButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
