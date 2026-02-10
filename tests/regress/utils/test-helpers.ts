import { Page, expect, Locator } from '@playwright/test';
import { NetworkError } from '../types';

/**
 * Утилиты для тестов
 */

// ============ Генераторы тестовых данных ============

/**
 * Генерирует уникальный email для тестов
 * @param prefix - префикс для email
 */
export function generateTestEmail(prefix: string = 'test'): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${random}@test.test`;
}

/**
 * Генерирует уникальный номер телефона
 * @param format - формат номера ('+7' или '8')
 */
export function generateTestPhone(format: '+7' | '8' = '+7'): string {
  const code = Math.floor(900 + Math.random() * 100);
  const part1 = Math.floor(100 + Math.random() * 900);
  const part2 = Math.floor(10 + Math.random() * 90);
  const part3 = Math.floor(10 + Math.random() * 90);
  return `${format} (${code}) ${part1}-${part2}-${part3}`;
}

/**
 * Генерирует случайную дату рождения
 * @param minAge - минимальный возраст
 * @param maxAge - максимальный возраст
 */
export function generateBirthDate(minAge: number = 18, maxAge: number = 65): string {
  const today = new Date();
  const minYear = today.getFullYear() - maxAge;
  const maxYear = today.getFullYear() - minAge;
  const year = minYear + Math.floor(Math.random() * (maxYear - minYear));
  const month = Math.floor(1 + Math.random() * 12).toString().padStart(2, '0');
  const day = Math.floor(1 + Math.random() * 28).toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Генерирует случайное ФИО
 */
export function generateFIO(): { firstName: string; lastName: string; middleName: string } {
  const firstNames = ['Иван', 'Петр', 'Александр', 'Михаил', 'Сергей', 'Дмитрий', 'Андрей'];
  const lastNames = ['Иванов', 'Петров', 'Сидоров', 'Козлов', 'Новиков', 'Морозов', 'Волков'];
  const middleNames = ['Иванович', 'Петрович', 'Александрович', 'Михайлович', 'Сергеевич'];

  return {
    firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
    lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
    middleName: middleNames[Math.floor(Math.random() * middleNames.length)],
  };
}

// ============ Сетевые утилиты ============

/**
 * Создает монитор сетевых ошибок
 * @param page - экземпляр страницы
 */
export function createNetworkErrorMonitor(page: Page): {
  errors: NetworkError[];
  start: () => void;
  stop: () => void;
  getErrors: () => NetworkError[];
  clear: () => void;
} {
  const errors: NetworkError[] = [];
  let isMonitoring = false;

  const handler = (response: { status: () => number; url: () => string }) => {
    const status = response.status();
    if (status >= 400) {
      errors.push({ status, url: response.url() });
    }
  };

  return {
    errors,
    start: () => {
      if (!isMonitoring) {
        page.on('response', handler);
        isMonitoring = true;
      }
    },
    stop: () => {
      if (isMonitoring) {
        page.off('response', handler);
        isMonitoring = false;
      }
    },
    getErrors: () => [...errors],
    clear: () => {
      errors.length = 0;
    },
  };
}

// ============ Утилиты ожидания ============

/**
 * Безопасное ожидание с retry
 * @param action - функция для выполнения
 * @param retries - количество попыток
 * @param delay - задержка между попытками
 */
export async function retryAction<T>(
  action: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let i = 0; i < retries; i++) {
    try {
      return await action();
    } catch (error) {
      lastError = error as Error;
      if (i < retries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

/**
 * Ожидает стабилизации элемента (перестает двигаться)
 * @param locator - локатор элемента
 * @param timeout - таймаут ожидания
 */
export async function waitForElementStable(
  locator: Locator,
  timeout: number = 5000
): Promise<void> {
  const startTime = Date.now();
  let lastBox = await locator.boundingBox();
  
  while (Date.now() - startTime < timeout) {
    await new Promise(resolve => setTimeout(resolve, 100));
    const currentBox = await locator.boundingBox();
    
    if (
      lastBox &&
      currentBox &&
      lastBox.x === currentBox.x &&
      lastBox.y === currentBox.y &&
      lastBox.width === currentBox.width &&
      lastBox.height === currentBox.height
    ) {
      return;
    }
    
    lastBox = currentBox;
  }
}

// ============ Утилиты для форм ============

/**
 * Заполняет поле ввода с очисткой
 * @param locator - локатор поля
 * @param value - значение для ввода
 */
export async function fillField(locator: Locator, value: string): Promise<void> {
  await locator.clear();
  await locator.fill(value);
}

/**
 * Выбирает опцию из выпадающего списка
 * @param page - экземпляр страницы
 * @param labelText - текст лейбла
 * @param optionText - текст опции
 */
export async function selectFromDropdown(
  page: Page,
  labelText: string,
  optionText: string
): Promise<void> {
  const container = page.locator('.input-container', {
    has: page.getByText(labelText, { exact: true }),
  });
  
  await expect(container.first()).toBeVisible();
  
  const control = container.first().locator('.multiselect').first();
  await expect(control).toBeVisible();
  await control.click();
  
  const dropdownList = page.locator('css=ul:visible:not(:has(a))');
  await expect(dropdownList.first()).toBeVisible();
  
  const option = dropdownList.first().locator(`li:has-text("${optionText}")`).first();
  await expect(option).toBeVisible();
  await option.click();
}

// ============ Утилиты для скриншотов ============

/**
 * Скрывает динамический контент перед скриншотом
 * @param page - экземпляр страницы
 */
export async function hideDynamicContent(page: Page): Promise<void> {
  await page.evaluate(() => {
    // Скрываем элементы с датами и временем
    document.querySelectorAll('[class*="date"], [class*="time"], [class*="timestamp"]')
      .forEach(el => {
        (el as HTMLElement).style.visibility = 'hidden';
      });
    
    // Скрываем рекламу и баннеры
    document.querySelectorAll('[class*="banner"], [class*="ad"], [class*="promo"]')
      .forEach(el => {
        (el as HTMLElement).style.visibility = 'hidden';
      });
  });
}

// ============ Утилиты для работы с датами ============

/**
 * Форматирует дату в российский формат
 * @param date - дата
 */
export function formatDateRu(date: Date): string {
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Форматирует дату для API
 * @param date - дата
 */
export function formatDateApi(date: Date): string {
  return date.toISOString().split('T')[0];
}

// ============ Утилиты для логирования ============

/**
 * Логирует шаг теста
 * @param step - номер шага
 * @param description - описание
 */
export function logStep(step: number, description: string): void {
  console.log(`  Шаг ${step}: ${description}`);
}

/**
 * Логирует результат проверки
 * @param success - успешность
 * @param message - сообщение
 */
export function logResult(success: boolean, message: string): void {
  const icon = success ? '✓' : '✗';
  console.log(`${icon} ${message}`);
}

// ============ Утилиты для браузера ============

/**
 * Определяет тип браузера
 * @param page - экземпляр страницы
 */
export function getBrowserName(page: Page): string {
  return page.context().browser()?.browserType().name() ?? 'unknown';
}

/**
 * Проверяет, является ли браузер Safari
 * @param page - экземпляр страницы
 */
export function isSafari(page: Page): boolean {
  return getBrowserName(page) === 'webkit';
}

/**
 * Проверяет, является ли браузер Chrome
 * @param page - экземпляр страницы
 */
export function isChrome(page: Page): boolean {
  return getBrowserName(page) === 'chromium';
}
