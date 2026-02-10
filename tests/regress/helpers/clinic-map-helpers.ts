import { Page, expect } from '@playwright/test';

/**
 * Константы для тестов карты клиник
 */
export const CLINIC_MAP_PATHS = {
  BASE: '/health/zashchita-ot-kleshcha',
} as const;

export const SELECTORS = {
  HEADING: 'heading',
  FILTER_TRIGGER: '#filter-trigger',
  FILTER_REGION: '.filter.filter-text',
  REGION_INPUT: 'textbox[name="Ваш регион"]',
  CLINIC_LIST_ITEM: 'text=/ООО|ИП|ЗАО|ОАО/',
  CLINIC_BADGE: '.card-clinic-badge',
  APPLY_BUTTON: 'button[name="Применить"]',
  RESET_BUTTON: 'button[name="Cбросить"]',
} as const;

export const TEXT_CONTENT = {
  HEADING: 'Список организаций для получения медицинской помощи',
  SERVICES: 'Услуги',
  ADDRESS: 'Адрес',
  SERVICE_VIRULENCE: 'Исследование клеща на вирулентность',
  CATEGORY_CHILDREN: 'Дети (0-13 лет)',
  CATEGORY_TEENAGERS: 'Подростки (14-17 лет)',
  CATEGORY_ADULTS: 'Взрослые (18+)',
  BADGE_CHILDREN: 'Дети',
  BADGE_TEENAGERS: 'Подростки',
  BADGE_ADULTS: 'Взрослые',
} as const;

export const TIMEOUTS = {
  DEFAULT: 10000,
  CLINIC_LOAD: 10000,
} as const;

/**
 * Открывает страницу карты клиник и проверяет заголовок
 */
export async function openClinicMapPage(page: Page): Promise<void> {
  await page.goto(CLINIC_MAP_PATHS.BASE);
  await expect(
    page.getByRole(SELECTORS.HEADING, { name: TEXT_CONTENT.HEADING })
  ).toBeVisible();
}

/**
 * Открывает модальное окно фильтров
 */
export async function openFilters(page: Page): Promise<void> {
  await expect(page.locator(SELECTORS.FILTER_TRIGGER)).toBeVisible();
  await page.locator(SELECTORS.FILTER_TRIGGER).click();
}

/**
 * Выбирает фильтр услуги по тексту
 */
export async function selectServiceFilter(page: Page, serviceName: string): Promise<void> {
  await page
    .locator('label')
    .filter({ hasText: serviceName })
    .click();
}

/**
 * Выбирает фильтр категории по тексту
 */
export async function selectCategoryFilter(page: Page, categoryName: string): Promise<void> {
  await page
    .locator('label')
    .filter({ hasText: categoryName })
    .click();
}

/**
 * Применяет выбранные фильтры
 */
export async function applyFilters(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Применить' }).click();
}

/**
 * Сбрасывает фильтры
 */
export async function resetFilters(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Cбросить' }).click();
}

/**
 * Ожидает загрузку списка клиник
 */
export async function waitForClinicList(page: Page): Promise<void> {
  await page.waitForSelector(SELECTORS.CLINIC_LIST_ITEM, {
    state: 'visible',
    timeout: TIMEOUTS.CLINIC_LOAD,
  });
}

/**
 * Выбирает первую доступную клинику из списка
 */
export async function selectFirstClinic(page: Page): Promise<void> {
  await waitForClinicList(page);
  const clinicList = page.locator(SELECTORS.CLINIC_LIST_ITEM);
  await expect(clinicList.first()).toBeVisible({ timeout: TIMEOUTS.CLINIC_LOAD });
  await clinicList.first().click();
}

/**
 * Выбирает регион через фильтр
 */
export async function selectRegion(page: Page, regionQuery: string, regionName: string): Promise<void> {
  await page.locator(SELECTORS.FILTER_REGION).click();
  await page.getByRole('textbox', { name: 'Ваш регион' }).fill(regionQuery);
  await page.locator('div').filter({ hasText: new RegExp(`^${regionName}$`) }).click();
}

/**
 * Проверяет наличие категории в карточке клиники
 */
export async function expectCategoryInClinicCard(
  page: Page,
  categoryName: string | RegExp
): Promise<void> {
  const badgeLocator = page
    .locator(SELECTORS.CLINIC_BADGE)
    .filter({ hasText: categoryName })
    .first();
  await expect(badgeLocator).toBeVisible();
}

/**
 * Проверяет наличие услуги в карточке клиники
 */
export async function expectServiceInClinicCard(page: Page, serviceName: string): Promise<void> {
  await expect(page.getByText(serviceName)).toBeVisible();
}

/**
 * Проверяет наличие секции в карточке клиники
 */
export async function expectSectionInClinicCard(page: Page, sectionName: string): Promise<void> {
  await expect(page.getByText(sectionName, { exact: true })).toBeVisible();
}

/**
 * Проверяет наличие текста в карточке клиники (например, название города в адресе)
 */
export async function expectTextInClinicCard(page: Page, text: string | RegExp): Promise<void> {
  if (text instanceof RegExp) {
    await expect(page.getByText(text)).toBeVisible();
  } else {
    await expect(page.getByText(text)).toBeVisible();
  }
}
