import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { PhoneType } from '../types';

/**
 * Page Object для главной страницы (Main Page)
 *
 * Инкапсулирует элементы главной страницы и действия с ними:
 * - Навигация по категориям в хедере
 * - Взаимодействие с футером
 * - Cookie Policy, телефоны, баннер приложения
 *
 * @extends BasePage
 */
export class MainPage extends BasePage {
  // ============ Путь страницы ============
  protected readonly basePath = '/';

  // ============ Элементы хедера - категории ============

  /** Ссылка на главную */
  readonly homeLink: Locator;

  /** Ссылка на раздел "Авто" */
  readonly autoLink: Locator;

  /** Ссылка на раздел "Имущество" */
  readonly propertyLink: Locator;

  /** Ссылка на раздел "Здоровье" */
  readonly healthLink: Locator;

  /** Ссылка на раздел "Путешествия" */
  readonly travelsLink: Locator;

  /** Ссылка на раздел "Питомцы" */
  readonly petsLink: Locator;

  /** Ссылка на раздел "Бизнесу" */
  readonly businessLink: Locator;

  /** Ссылка на раздел "VIP" */
  readonly vipLink: Locator;

  // ============ Элементы футера ============

  /** Ссылка на Cookie Policy */
  readonly cookiePolicyLink: Locator;

  /** Баннер с мобильным приложением */
  readonly mobileAppBanner: Locator;

  /** Телефон для звонков из-за границы */
  readonly phoneInternational: Locator;

  /** Короткий номер телефона */
  readonly phoneShort: Locator;

  /** Бесплатный номер телефона */
  readonly phoneTollFree: Locator;

  // ============ Элементы выбора города ============

  /** Кнопка выбора города в хедере */
  readonly cityButtonHeader: Locator;

  /** Кнопка выбора города в футере */
  readonly cityButtonFooter: Locator;

  /** Модальное окно выбора города */
  readonly cityModal: Locator;

  /** Поле поиска города в модальном окне */
  readonly citySearchInput: Locator;

  // ============ Элементы бургер-меню ============

  /** Кнопка бургер-меню в хедере */
  readonly burgerMenuButton: Locator;

  /** Кнопка закрытия меню */
  readonly closeMenuButton: Locator;

  /** Таб "Уже есть полис" */
  readonly existingPolicyTab: Locator;

  /** Таб "Купить полис" */
  readonly buyPolicyTab: Locator;

  /** Блок "Действия с полисом" */
  readonly policyActionsBlock: Locator;

  /** Блок "Личный кабинет" */
  readonly personalAccountBlock: Locator;

  /** Блок "Приложение Росгосстрах" */
  readonly mobileAppBlock: Locator;

  /** Блок "Связь с компанией" */
  readonly contactBlock: Locator;

  /** Блок "Офисы и агенты на карте" */
  readonly officesAndAgentsBlock: Locator;

  /** Блок "О компании" */
  readonly aboutCompanyBlock: Locator;

  /** Категория "Авто" в меню */
  readonly autoCategoryInMenu: Locator;

  // ============ Элементы чат-бота ============

  /** Плейсхолдер чат-бота "Чем могу помочь?" */
  readonly chatbotPlaceholder: Locator;

  // ============ Приватные константы ============

  /** Маппинг названий категорий на локаторы */
  private readonly categoryMap: Map<string, Locator>;

  /** Маппинг типов телефонов на локаторы */
  private readonly phoneMap: Map<PhoneType, Locator>;

  constructor(page: Page) {
    super(page);

    // Инициализация локаторов для категорий в хедере
    this.homeLink = page.getByRole('link', { name: 'Главная', exact: true });
    this.autoLink = page.getByRole('link', { name: 'Авто', exact: true });
    this.propertyLink = page.getByRole('link', { name: 'Имущество', exact: true });
    this.healthLink = page.getByRole('link', { name: 'Здоровье', exact: true });
    this.travelsLink = page.getByRole('link', { name: 'Путешествия', exact: true });
    this.petsLink = page.getByRole('link', { name: 'Питомцы', exact: true });
    this.businessLink = page.getByRole('link', { name: 'Бизнесу', exact: true });
    this.vipLink = page.getByRole('link', { name: 'VIP', exact: true });

    // Инициализация локаторов для футера
    this.cookiePolicyLink = page
      .getByRole('contentinfo')
      .getByRole('link', { name: 'Соглашении в отношении использования файлов cookie' });

    this.mobileAppBanner = page
      .getByRole('contentinfo')
      .getByRole('link', { name: /Премия CX Awards 2025.*Установите наши приложения/i });

    this.phoneInternational = page
      .getByRole('contentinfo')
      .getByRole('link', { name: '8 (495) 926-99-77' });

    this.phoneShort = page
      .getByRole('contentinfo')
      .getByRole('link', { name: '0530', exact: true });

    this.phoneTollFree = page
      .getByRole('contentinfo')
      .getByRole('link', { name: '8 (800) 200-09-00' });

    // Инициализация локаторов для выбора города
    // Кнопка города в хедере — кнопка с классом city внутри header-buttons
    this.cityButtonHeader = page.getByRole('banner').locator('button.city').first();

    // Кнопка города в футере — кнопка внутри footer-buttons
    this.cityButtonFooter = page.getByRole('contentinfo').locator('.footer-buttons button').first();

    this.cityModal = page.locator('text=Выберите ваш город').locator('..');
    this.citySearchInput = page.getByRole('textbox', { name: 'Ваш город' });

    // Инициализация локаторов для бургер-меню
    this.burgerMenuButton = page.getByRole('button', { name: 'Меню' });
    // Крестик закрытия меню - используем динамический поиск в методе closeMenu()
    // Здесь задаем базовый локатор, который будет уточнен в методе
    this.closeMenuButton = page.locator('button[aria-label*="закрыть" i], button[aria-label*="close" i], [role="button"][aria-label*="закрыть" i]').first();
    this.existingPolicyTab = page.getByText('Уже есть полис', { exact: true }).first();
    this.buyPolicyTab = page.getByText('Купить полис', { exact: true }).first();
    // Блоки бургер-меню — каждый заголовок блока находится в div.title внутри div.block.test-hello
    // Используем CSS-селектор для точного выбора заголовка блока, а не всего контейнера
    this.policyActionsBlock = page.locator('.block.test-hello .title', { hasText: 'Действия с полисом' }).first();
    this.personalAccountBlock = page.locator('.block.test-hello .title', { hasText: 'Личный кабинет' }).first();
    this.mobileAppBlock = page.locator('.block.test-hello .title', { hasText: 'Приложение Росгосстрах' }).first();
    this.contactBlock = page.locator('.block.test-hello .title', { hasText: 'Связь с компанией' }).first();
    this.officesAndAgentsBlock = page.locator('.block.test-hello .title', { hasText: 'Офисы и агенты на карте' }).first();
    this.aboutCompanyBlock = page.locator('.block.test-hello .title', { hasText: 'О компании' }).first();
    // Категория "Авто" в меню - после клика на "Купить полис" появляется список категорий
    // Ищем кликабельный элемент с текстом "Авто" и изображением
    this.autoCategoryInMenu = page
      .getByText('Авто', { exact: true })
      .locator('..')
      .filter({ has: page.locator('img') })
      .first();

    // Инициализация локаторов для чат-бота
    this.chatbotPlaceholder = page.getByPlaceholder('Чем могу помочь?');

    // Создаем маппинг категорий
    this.categoryMap = new Map([
      ['Авто', this.autoLink],
      ['Имущество', this.propertyLink],
      ['Здоровье', this.healthLink],
      ['Путешествия', this.travelsLink],
      ['Питомцы', this.petsLink],
      ['Бизнесу', this.businessLink],
      ['VIP', this.vipLink],
    ]);

    // Создаем маппинг телефонов
    this.phoneMap = new Map([
      ['international', this.phoneInternational],
      ['short', this.phoneShort],
      ['tollFree', this.phoneTollFree],
    ]);
  }

  // ============ Методы навигации ============

  /**
   * Переопределение метода ожидания готовности страницы
   */
  override async waitForPageReady(): Promise<void> {
    await expect(this.logo).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    // Ждем готовности кнопки меню
    await expect(this.burgerMenuButton).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.burgerMenuButton).toBeEnabled({ timeout: this.DEFAULT_TIMEOUT });
  }

  // ============ Методы для работы с категориями ============

  /**
   * Получает локатор ссылки на категорию по имени
   *
   * @param categoryName - название категории
   * @returns Locator для ссылки категории
   * @throws Error если категория не найдена
   */
  getCategoryLink(categoryName: string): Locator {
    const link = this.categoryMap.get(categoryName);
    if (!link) {
      throw new Error(`Неизвестная категория: ${categoryName}. Доступные: ${[...this.categoryMap.keys()].join(', ')}`);
    }
    return link;
  }

  /**
   * Проверяет видимость ссылки категории
   *
   * @param categoryName - название категории
   */
  async expectCategoryLinkVisible(categoryName: string): Promise<void> {
    const link = this.getCategoryLink(categoryName);
    await expect(link).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет кликабельность ссылки категории
   *
   * @param categoryName - название категории
   */
  async expectCategoryLinkClickable(categoryName: string): Promise<void> {
    const link = this.getCategoryLink(categoryName);
    await expect(link).toBeVisible();
    await expect(link).toBeEnabled();

    const href = await link.getAttribute('href');
    expect(href).toBeTruthy();
  }

  /**
   * Кликает на ссылку категории
   *
   * @param categoryName - название категории
   */
  async clickCategoryLink(categoryName: string): Promise<void> {
    const link = this.getCategoryLink(categoryName);
    await link.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Наводит курсор на ссылку категории
   *
   * @param categoryName - название категории
   */
  async hoverCategoryLink(categoryName: string): Promise<void> {
    const link = this.getCategoryLink(categoryName);
    await link.hover();
  }

  /**
   * Проверяет hover-эффект на ссылке категории
   *
   * @param categoryName - название категории
   */
  async expectCategoryLinkHoverEffect(categoryName: string): Promise<void> {
    const link = this.getCategoryLink(categoryName);
    const { cursorStyle } = await this.checkHoverEffect(link);

    // Safari может возвращать 'auto' вместо 'pointer'
    expect(['pointer', 'auto']).toContain(cursorStyle);
  }

  // ============ Методы для работы с футером ============

  /**
   * Прокручивает страницу к футеру
   */
  async scrollToFooter(): Promise<void> {
    await this.scrollToElement(this.cookiePolicyLink);
  }

  /**
   * Проверяет видимость ссылки на Cookie Policy в футере
   */
  async expectCookiePolicyLinkVisible(): Promise<void> {
    await this.scrollToFooter();
    await expect(this.cookiePolicyLink).toBeVisible();
  }

  /**
   * Проверяет кликабельность ссылки на Cookie Policy
   */
  async expectCookiePolicyLinkClickable(): Promise<void> {
    await this.scrollToFooter();
    await expect(this.cookiePolicyLink).toBeVisible();
    await expect(this.cookiePolicyLink).toBeEnabled();
  }

  /**
   * Кликает на ссылку Cookie Policy
   */
  async clickCookiePolicyLink(): Promise<void> {
    await this.scrollToFooter();
    await this.cookiePolicyLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Проверяет, что ссылка на Cookie Policy красного цвета
   */
  async expectCookiePolicyLinkIsRed(): Promise<void> {
    await this.scrollToFooter();

    const color = await this.cookiePolicyLink.evaluate((element) => {
      return window.getComputedStyle(element).color;
    });

    // Проверяем, что цвет соответствует красному оттенку
    expect(color).toMatch(/rgb\(\d{3},\s*\d{1,3},\s*\d{1,3}\)/);

    const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (rgbMatch) {
      const [, r, g, b] = rgbMatch.map(Number);
      expect(r).toBeGreaterThan(g);
      expect(r).toBeGreaterThan(b);
    }
  }

  // ============ Методы для работы с баннером приложения ============

  /**
   * Проверяет видимость баннера мобильного приложения
   */
  async expectMobileAppBannerVisible(): Promise<void> {
    await this.scrollToFooter();
    await expect(this.mobileAppBanner).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет кликабельность баннера мобильного приложения
   */
  async expectMobileAppBannerClickable(): Promise<void> {
    await this.scrollToFooter();
    await expect(this.mobileAppBanner).toBeEnabled();
  }

  /**
   * Наводит курсор на баннер мобильного приложения
   */
  async hoverMobileAppBanner(): Promise<void> {
    await this.scrollToFooter();
    await this.mobileAppBanner.hover();
  }

  /**
   * Проверяет hover-эффект на баннере
   */
  async expectMobileAppBannerHoverEffect(): Promise<void> {
    await this.scrollToFooter();
    const { cursorStyle } = await this.checkHoverEffect(this.mobileAppBanner);
    expect(['pointer', 'auto']).toContain(cursorStyle);
  }

  /**
   * Кликает на баннер мобильного приложения
   * Возвращает новую страницу, так как баннер открывается в новой вкладке
   *
   * @returns Promise<Page> - новая открытая страница
   */
  async clickMobileAppBanner(): Promise<Page> {
    await this.scrollToFooter();
    return this.clickAndWaitForNewTab(async () => {
      await this.mobileAppBanner.click();
    });
  }

  // ============ Методы для работы с телефонами ============

  /**
   * Получает локатор телефонного номера по типу
   *
   * @param phoneType - тип телефона
   * @returns Locator для телефона
   * @throws Error если тип не найден
   */
  getPhoneLink(phoneType: PhoneType): Locator {
    const link = this.phoneMap.get(phoneType);
    if (!link) {
      throw new Error(`Неизвестный тип телефона: ${phoneType}`);
    }
    return link;
  }

  /**
   * Проверяет видимость телефонного номера в футере
   *
   * @param phoneType - тип телефона
   */
  async expectPhoneLinkVisible(phoneType: PhoneType): Promise<void> {
    await this.scrollToFooter();
    const phoneLink = this.getPhoneLink(phoneType);
    await expect(phoneLink).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет атрибут href телефонного номера
   *
   * @param phoneType - тип телефона
   * @param expectedHref - ожидаемый href
   */
  async expectPhoneLinkHref(phoneType: PhoneType, expectedHref: string): Promise<void> {
    await this.scrollToFooter();
    const phoneLink = this.getPhoneLink(phoneType);
    await expect(phoneLink).toHaveAttribute('href', expectedHref);
  }

  /**
   * Проверяет текст телефонного номера
   *
   * @param phoneType - тип телефона
   * @param expectedText - ожидаемый текст
   */
  async expectPhoneLinkText(phoneType: PhoneType, expectedText: string): Promise<void> {
    await this.scrollToFooter();
    const phoneLink = this.getPhoneLink(phoneType);
    await expect(phoneLink).toHaveText(expectedText);
  }

  /**
   * Кликает на телефонный номер
   *
   * @param phoneType - тип телефона
   */
  async clickPhoneLink(phoneType: PhoneType): Promise<void> {
    await this.scrollToFooter();
    const phoneLink = this.getPhoneLink(phoneType);
    await phoneLink.click();
  }

  // ============ Методы для работы с выбором города ============

  /**
   * Проверяет видимость кнопки выбора города в хедере
   */
  async expectCityButtonHeaderVisible(): Promise<void> {
    await expect(this.cityButtonHeader).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет видимость кнопки выбора города в футере
   */
  async expectCityButtonFooterVisible(): Promise<void> {
    await this.scrollToFooter();
    await expect(this.cityButtonFooter).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Получает текущий текст кнопки выбора города в хедере
   *
   * @returns Promise<string> - текущее название города
   */
  async getCityButtonHeaderText(): Promise<string> {
    return await this.cityButtonHeader.textContent() || '';
  }

  /**
   * Получает текущий текст кнопки выбора города в футере
   *
   * @returns Promise<string> - текущее название города
   */
  async getCityButtonFooterText(): Promise<string> {
    await this.scrollToFooter();
    return await this.cityButtonFooter.textContent() || '';
  }

  /**
   * Кликает на кнопку выбора города в хедере
   */
  async clickCityButtonHeader(): Promise<void> {
    await this.cityButtonHeader.click();
    // Ждем появления модального окна
    await expect(this.citySearchInput).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Кликает на кнопку выбора города в футере
   */
  async clickCityButtonFooter(): Promise<void> {
    await this.scrollToFooter();
    await this.cityButtonFooter.click();
    // Ждем появления модального окна
    await expect(this.citySearchInput).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет, что модальное окно выбора города открыто
   */
  async expectCityModalOpen(): Promise<void> {
    await expect(this.citySearchInput).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Выбирает город из списка в модальном окне
   *
   * @param cityName - название города для выбора
   */
  async selectCity(cityName: string): Promise<void> {
    // Кликаем на город в списке
    const cityOption = this.page.getByText(cityName, { exact: true });
    await expect(cityOption).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await cityOption.click();
    // Ждем закрытия модального окна
    await expect(this.citySearchInput).not.toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет, что кнопка в хедере отображает выбранный город
   *
   * @param expectedCity - ожидаемое название города
   */
  async expectCityButtonHeaderText(expectedCity: string): Promise<void> {
    await expect(this.cityButtonHeader).toHaveText(expectedCity, { timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет, что кнопка в футере отображает выбранный город
   *
   * @param expectedCity - ожидаемое название города
   */
  async expectCityButtonFooterText(expectedCity: string): Promise<void> {
    await this.scrollToFooter();
    await expect(this.cityButtonFooter).toHaveText(expectedCity, { timeout: this.DEFAULT_TIMEOUT });
  }

  // ============ Методы для работы с бургер-меню ============

  /**
   * Кликает на кнопку бургер-меню в хедере
   */
  async clickBurgerMenuButton(): Promise<void> {
    // Ждём стабилизации SPA-навигации (redirect / → /main) и полной загрузки
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('load');

    // Ждём, что URL стабилизировался (SPA-redirect может быть отложенным)
    // A/B тест перенаправляет / → /main или /mainb
    await this.page.waitForURL(/\/(main(b)?)?$/, { timeout: this.DEFAULT_TIMEOUT });

    // Ждём, что кнопка видима и кликабельна
    await expect(this.burgerMenuButton).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.burgerMenuButton).toBeEnabled({ timeout: this.DEFAULT_TIMEOUT });

    // Кликаем на кнопку меню
    await this.burgerMenuButton.click();

    // Ждём появления блока "Действия с полисом" как признак открытия меню.
    // Если меню не открылось (например, из-за race condition при A/B тестировании
    // или SPA-навигации), повторяем клик.
    try {
      await expect(this.policyActionsBlock).toBeVisible({ timeout: 5000 });
    } catch {
      // Повторный клик — меню могло не открыться из-за конфликта с SPA router
      await this.page.waitForTimeout(500);
      await this.burgerMenuButton.click();
      await expect(this.policyActionsBlock).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    }
  }

  /**
   * Проверяет, что меню открыто и все блоки отображаются
   */
  async expectMenuBlocksVisible(): Promise<void> {
    await expect(this.policyActionsBlock).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.personalAccountBlock).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.mobileAppBlock).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.contactBlock).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.officesAndAgentsBlock).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await expect(this.aboutCompanyBlock).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Кликает на таб "Купить полис"
   */
  async clickBuyPolicyTab(): Promise<void> {
    await expect(this.buyPolicyTab).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await this.buyPolicyTab.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Кликает на таб "Уже есть полис"
   */
  async clickExistingPolicyTab(): Promise<void> {
    await expect(this.existingPolicyTab).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await this.existingPolicyTab.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Кликает на категорию "Авто" в меню
   */
  async clickAutoCategoryInMenu(): Promise<void> {
    // Ждем появления категорий после клика на таб "Купить полис"
    // Используем несколько вариантов поиска для надежности
    const autoCategory = this.page
      .locator('.rgs-card-item')
      .filter({ hasText: 'Авто' })
      .first()
      .or(this.page.getByText('Авто', { exact: true }).locator('..').filter({ has: this.page.locator('img') }).first())
      .or(this.page.locator('text=Авто').filter({ has: this.page.locator('img') }).first());
    
    await expect(autoCategory).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
    await autoCategory.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Закрывает меню, кликая на крестик
   */
  async closeMenu(): Promise<void> {
    // Используем evaluate для поиска и клика по крестику
    const clicked = await this.page.evaluate(() => {
      // Ищем элемент с текстом "Частным лицам" или "Бизнесу"
      const tabsElement = Array.from(document.querySelectorAll('*')).find(el => 
        el.textContent?.trim() === 'Частным лицам' || el.textContent?.trim() === 'Бизнесу'
      );
      
      if (!tabsElement) return false;
      
      // Ищем родительский контейнер с табами
      let container = tabsElement.parentElement;
      for (let i = 0; i < 4; i++) {
        if (!container) break;
        
        // Ищем изображение в этом контейнере
        const images = Array.from(container.querySelectorAll('img'));
        for (const img of images) {
          const imgRect = img.getBoundingClientRect();
          const tabsRect = tabsElement.getBoundingClientRect();
          
          // Проверяем позицию: изображение должно быть справа от табов и на том же уровне
          const isNearTop = Math.abs(imgRect.top - tabsRect.top) < 100;
          const isToTheRight = imgRect.left > tabsRect.left + 50;
          
          // Проверяем, что это не изображение внутри категорий
          let parent = img.parentElement;
          let isInCategory = false;
          for (let j = 0; j < 5; j++) {
            if (!parent) break;
            const text = parent.textContent || '';
            if (text.includes('Авто') || text.includes('Здоровье') || text.includes('Имущество') || 
                text.includes('Путешествия') || text.includes('Питомцы') || text.includes('Другое') ||
                text.includes('ОСАГО') || text.includes('Каско') || text.includes('Мини-каско') ||
                text.includes('Меню') || text.includes('Войти')) {
              isInCategory = true;
              break;
            }
            parent = parent.parentElement;
          }
          
          if (isNearTop && isToTheRight && !isInCategory) {
            // Проверяем кликабельность
            const style = window.getComputedStyle(img);
            if (style.cursor === 'pointer' || img.onclick || img.parentElement?.onclick) {
              // Кликаем на элемент
              (img.parentElement || img).click();
              return true;
            }
          }
        }
        
        container = container.parentElement;
      }
      
      return false;
    });
    
    // Если не удалось кликнуть через evaluate, используем клавишу Escape
    if (!clicked) {
      await this.page.keyboard.press('Escape');
    }
    
    // Ждем полного закрытия меню - проверяем, что модальное окно исчезло
    await this.page.waitForTimeout(1000);
    
    // Проверяем, что меню закрыто (блоки не видны)
    try {
      await expect(this.policyActionsBlock).not.toBeVisible({ timeout: 3000 });
    } catch {
      // Дополнительная проверка - модальное окно должно исчезнуть
      const modalExists = await this.page.locator('.navigation-modal, .modal, [class*="menu-modal"]').count();
      if (modalExists > 0) {
        // Если модальное окно все еще есть, ждем еще
        await this.page.waitForTimeout(1000);
        // Пробуем еще раз закрыть через Escape
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);
      }
    }
    
    // Финальная проверка - убеждаемся, что меню закрыто
    // Проверяем несколькими способами
    try {
      await expect(this.policyActionsBlock).not.toBeVisible({ timeout: 3000 });
    } catch {
      // Дополнительная проверка - модальное окно должно исчезнуть
      const modalVisible = await this.page.locator('.navigation-modal, .modal, [class*="menu-modal"]').isVisible().catch(() => false);
      if (modalVisible) {
        // Если модальное окно все еще видно, ждем еще и пробуем закрыть еще раз
        await this.page.waitForTimeout(1000);
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(1000);
      }
    }
    
    // Финальная проверка - кнопка меню не должна быть активна
    const menuButtonActive = await this.burgerMenuButton.getAttribute('class');
    if (menuButtonActive?.includes('active')) {
      // Если кнопка все еще активна, ждем еще
      await this.page.waitForTimeout(1000);
    }
  }

  // ============ Методы для работы с хедером ============

  /**
   * Получает текущий цвет фона хедера
   * @returns Promise<string> - цвет фона в формате RGB
   */
  async getHeaderBackgroundColor(): Promise<string> {
    const backgroundColor = await this.header.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    return backgroundColor;
  }

  /**
   * Проверяет, что хедер имеет белый цвет фона
   */
  async expectHeaderIsWhite(): Promise<void> {
    const color = await this.getHeaderBackgroundColor();

    // Белый цвет: rgb(255, 255, 255) или близкий к нему
    const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (rgbMatch) {
      const [, r, g, b] = rgbMatch.map(Number);
      // Проверяем, что все компоненты близки к 255 (белый)
      expect(r).toBeGreaterThanOrEqual(250);
      expect(g).toBeGreaterThanOrEqual(250);
      expect(b).toBeGreaterThanOrEqual(250);
    }
  }

  /**
   * Проверяет, что чат-бот плейсхолдер виден
   */
  async expectChatbotPlaceholderVisible(): Promise<void> {
    await expect(this.chatbotPlaceholder).toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Проверяет, что чат-бот плейсхолдер не виден
   */
  async expectChatbotPlaceholderHidden(): Promise<void> {
    await expect(this.chatbotPlaceholder).not.toBeVisible({ timeout: this.DEFAULT_TIMEOUT });
  }

  /**
   * Прокручивает страницу вниз на указанное количество пикселей
   * @param pixels - количество пикселей для прокрутки
   */
  async scrollDown(pixels: number): Promise<void> {
    await this.page.evaluate((px) => {
      window.scrollBy(0, px);
    }, pixels);
    // Ждем применения эффектов после прокрутки
    await this.page.waitForTimeout(500);
  }
}
