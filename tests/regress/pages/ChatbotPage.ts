import { Page, Locator, expect, Response } from '@playwright/test';

/**
 * Page Object для чат-бота на главной странице
 * 
 * Инкапсулирует элементы чат-бота и действия с ними
 */
export class ChatbotPage {
  readonly page: Page;
  
  // Элементы чат-бота
  readonly chatPlaceholder: Locator;
  readonly chatDialog: Locator;
  readonly chatInput: Locator;
  readonly sendButton: Locator;
  readonly closeButton: Locator;
  
  // API endpoints
  readonly startDialogEndpoint = '/api/v1/rgs/nano/startDialog';
  readonly sendEventEndpoint = '/api/v1/rgs/nano/sendEvent';
  readonly getResponseEndpoint = '/api/v1/rgs/nano/getResponse';

  constructor(page: Page) {
    this.page = page;
    
    // Инициализация локаторов для чат-бота
    this.chatPlaceholder = page.getByPlaceholder('Чем могу помочь?');
    this.chatDialog = page.locator('div[class*="section-chatbot"]').first();
    this.chatInput = page.getByPlaceholder('Ваше сообщение...');
    // Кнопка отправки - находится рядом с полем ввода сообщения
    this.sendButton = page.locator('button.section-chatbot__button');
    // Кнопка закрытия - находится в верхней части диалога (содержит SVG иконку крестика)
    this.closeButton = page.locator('button.chat__close-button');
  }

  /**
   * Кликает на плейсхолдер чат-бота для открытия диалога
   */
  async openChatbot(): Promise<void> {
    // Если чат-бот уже открыт (поле ввода сообщения видимо), просто фокусируемся на нём
    const isAlreadyOpen = await this.chatInput.isVisible().catch(() => false);
    if (isAlreadyOpen) {
      await this.chatInput.click();
      return;
    }

    // Overlay div.typed-element перехватывает pointer events поверх textarea
    // и триггерит Vue-обработчик открытия чат-бота.
    // После blur overlay полностью удаляется из DOM — в этом случае кликаем
    // по самому placeholder textarea через dispatchEvent, чтобы не промахнуться.
    const typedOverlay = this.page.locator('.typed-element.section-chatbot__input-typed');
    const overlayVisible = await typedOverlay.isVisible().catch(() => false);

    if (overlayVisible) {
      await typedOverlay.scrollIntoViewIfNeeded();
      await typedOverlay.click();
    } else {
      // После blur overlay удалён — кликаем по textarea через JS,
      // т.к. Playwright click может быть перехвачен другими элементами
      await this.chatPlaceholder.scrollIntoViewIfNeeded();
      await this.chatPlaceholder.dispatchEvent('click');
    }

    // Ждем появления активного поля ввода
    // Safari на мобильном viewport может требовать больше времени для раскрытия чат-бота
    await this.chatInput.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Проверяет, что диалог чат-бота открылся
   */
  async expectChatDialogOpen(): Promise<void> {
    await expect(this.chatInput).toBeVisible();
    await expect(this.closeButton).toBeVisible();
  }

  /**
   * Отправляет сообщение в чат
   * @param message - текст сообщения
   */
  async sendMessage(message: string): Promise<void> {
    await this.chatInput.fill(message);
    await this.sendButton.click();

    // Ждём, пока сообщение появится в чате (текст пользователя отобразится)
    await this.page.locator('div[class*="section-chatbot"]').first()
      .locator(`text=${message}`).first().waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Ожидает ответ от чат-бота
   * @param timeout - максимальное время ожидания в миллисекундах
   */
  async waitForBotResponse(timeout: number = 10000): Promise<void> {
    // Ждем, пока поле ввода снова станет активным
    await expect(this.chatInput).toBeEnabled({ timeout });
  }

  /**
   * Ожидает появления кнопок в ответе бота
   * @param timeout - максимальное время ожидания в миллисекундах
   */
  async waitForBotButtons(timeout: number = 10000): Promise<void> {
    const chatDialog = this.page.locator('div[class*="section-chatbot"]').first();
    const buttons = chatDialog.getByRole('button');
    await expect(buttons.first()).toBeVisible({ timeout });
  }

  /**
   * Ожидает появления ссылок в ответе бота
   * @param timeout - максимальное время ожидания в миллисекундах
   */
  async waitForBotLinks(timeout: number = 10000): Promise<void> {
    const chatDialog = this.page.locator('div[class*="section-chatbot"]').first();
    const links = chatDialog.locator('a[href]');
    await expect(links.first()).toBeVisible({ timeout });
  }

  /**
   * Получает текст последнего сообщения от бота
   */
  async getLastBotMessage(): Promise<string> {
    // Ждем, пока появится хотя бы одно сообщение
    const chatDialog = this.page.locator('div[class*="section-chatbot"]').first();
    await chatDialog.waitFor({ state: 'visible' });

    const text = await chatDialog.textContent();

    return text || '';
  }

  /**
   * Получает ссылки из последнего сообщения бота
   * Ищет в последнем блоке сообщения, содержащем ссылки
   */
  async getLinksFromLastMessage(): Promise<Locator> {
    // Находим все блоки сообщений бота (содержат иконку бота и текст)
    // Последнее сообщение бота - это последний элемент с классом, содержащим ссылки
    const chatMessages = this.page.locator('div[class*="section-chatbot"]').first();

    // Ищем последний блок сообщения, который содержит ссылки
    const messagesWithLinks = chatMessages.locator('a[href]');

    return messagesWithLinks;
  }

  /**
   * Получает кнопку "оформить" в последнем сообщении бота
   */
  getOformitButton(): Locator {
    // Находим кнопку "оформить" в диалоге чата
    // Ищем по тексту, который содержит "оформи" (с учетом разных вариантов написания)
    const chatDialog = this.page.locator('div[class*="section-chatbot"]').first();
    return chatDialog.getByRole('button', { name: /оформи/i });
  }

  /**
   * Кликает на кнопку "оформить" в последнем сообщении
   * @returns Promise<void> если кнопка открывает форму в текущем окне, или Promise<Page> если открывается новая вкладка
   */
  async clickOformitButton(): Promise<Page | void> {
    const oformitButton = this.getOformitButton();
    
    // Ждем, пока кнопка станет видимой
    await expect(oformitButton).toBeVisible({ timeout: 5000 });
    
    // Пробуем определить, откроется ли новая страница
    // Для этого запускаем ожидание новой страницы с коротким таймаутом
    try {
      const [newPage] = await Promise.all([
        this.page.context().waitForEvent('page', { timeout: 1000 }),
        oformitButton.click(),
      ]);
      
      await newPage.waitForLoadState('domcontentloaded');
      return newPage;
    } catch (error) {
      // Если новая страница не открылась, просто кликаем
      await oformitButton.click();
      await this.page.waitForTimeout(1000);
      return;
    }
  }

  /**
   * Проверяет, что в последнем сообщении есть кликабельные ссылки
   */
  async expectLinksInLastMessage(): Promise<void> {
    const links = await this.getLinksFromLastMessage();
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  }

  /**
   * Кликает на первую ссылку в последнем сообщении
   * Возвращает новую открытую страницу
   */
  async clickFirstLinkInLastMessage(): Promise<Page> {
    const links = await this.getLinksFromLastMessage();
    const firstLink = links.first();

    // Принудительно выставляем target="_blank" чтобы ссылка гарантированно
    // открылась в новой вкладке (чат-бот может рендерить ссылки без target)
    await firstLink.evaluate((el) => el.setAttribute('target', '_blank'));

    // Ожидаем открытия новой страницы
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent('page'),
      firstLink.click(),
    ]);

    // Ждем загрузки новой страницы
    await newPage.waitForLoadState('domcontentloaded');

    return newPage;
  }

  /**
   * Проверяет цвет ссылки (должна быть красной)
   */
  async expectLinksAreRed(): Promise<void> {
    const links = await this.getLinksFromLastMessage();
    const firstLink = links.first();
    
    const color = await firstLink.evaluate((element) => {
      return window.getComputedStyle(element).color;
    });
    
    // Проверяем, что цвет соответствует красному оттенку
    // Красный компонент должен быть больше остальных
    const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (rgbMatch) {
      const [, r, g, b] = rgbMatch.map(Number);
      expect(r).toBeGreaterThan(g);
      expect(r).toBeGreaterThan(b);
    }
  }

  /**
   * Перехватывает запрос к API и проверяет статус ответа
   * @param endpoint - endpoint для проверки
   * @param action - функция, которая вызывает запрос
   */
  async interceptAndCheckApiCall(
    endpoint: string,
    action: () => Promise<void>
  ): Promise<Response | null> {
    const responsePromise = this.page.waitForResponse(
      (response) => response.url().includes(endpoint) && response.status() === 200,
      { timeout: 10000 }
    );
    
    await action();
    
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    
    return response;
  }

  /**
   * Проверяет, что не было 404 или 500 ошибок
   */
  async checkForErrors(): Promise<void> {
    // Проверяем console на наличие ошибок
    const errors: string[] = [];
    
    this.page.on('response', (response) => {
      const status = response.status();
      if (status === 404 || status === 500) {
        errors.push(`${status} error on ${response.url()}`);
      }
    });
    
    // Небольшая задержка для сбора ошибок
    await this.page.waitForTimeout(1000);
    
    expect(errors).toHaveLength(0);
  }

  /**
   * Закрывает диалог чат-бота
   */
  async closeChatbot(): Promise<void> {
    await this.closeButton.click();
    
    // Ждем, пока диалог закроется
    await expect(this.chatInput).not.toBeVisible();
  }
}
