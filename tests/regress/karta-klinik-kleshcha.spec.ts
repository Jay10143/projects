import { test } from '@playwright/test';
import { ClinicMapPage } from './pages/ClinicMapPage';
import {
  SERVICES,
  AGE_CATEGORIES,
  CATEGORY_BADGES,
  SECTIONS,
  REGIONS,
} from './constants/clinic-map.constants';

/**
 * Тест-кейсы для раздела "Карта клиник клеща"
 * 
 * Используется Page Object Model для структурирования тестов
 * 
 * Проверяют:
 * - Отображение списка организаций
 * - Фильтрацию по услугам и категориям
 * - Выбор региона
 * - Отображение информации о выбранной клинике
 */
test.describe('Карта клиник клеща', () => {
  test('фильтрация по услуге и категории должна отображать клиники с выбранными параметрами', async ({ page }) => {
    const clinicMapPage = new ClinicMapPage(page);

    await clinicMapPage.goto();
    await clinicMapPage.openFilters();

    await clinicMapPage.selectServiceFilter(SERVICES.VIRULENCE);
    await clinicMapPage.selectCategoryFilter(AGE_CATEGORIES.TEENAGERS);
    await clinicMapPage.applyFilters();

    await clinicMapPage.selectFirstClinic();

    await clinicMapPage.expectServiceInCard(SERVICES.VIRULENCE);
    await clinicMapPage.expectCategoryInCard(/Дети|Подростки/);
});

  test('карточка клиники должна содержать услуги и адрес при выборе региона', async ({ page }) => {
    const clinicMapPage = new ClinicMapPage(page);

    await clinicMapPage.goto();
    await clinicMapPage.selectRegion(REGIONS.ROSTOV.QUERY, REGIONS.ROSTOV.FULL_NAME);
    await clinicMapPage.selectFirstClinic();

    await clinicMapPage.expectSectionInCard(SECTIONS.SERVICES);
    await clinicMapPage.expectSectionInCard(SECTIONS.ADDRESS);
});

  test('фильтр "Дети (0-13 лет)" должен показывать клиники с детским бейджем', async ({ page }) => {
    const clinicMapPage = new ClinicMapPage(page);

    await clinicMapPage.goto();
    await clinicMapPage.openFilters();

    await clinicMapPage.selectCategoryFilter(AGE_CATEGORIES.CHILDREN);
    await clinicMapPage.applyFilters();
    await clinicMapPage.selectFirstClinic();

    await clinicMapPage.expectCategoryInCard(CATEGORY_BADGES.CHILDREN);
});

  test('фильтр "Взрослые (18+)" должен показывать клиники с взрослым бейджем', async ({ page }) => {
    const clinicMapPage = new ClinicMapPage(page);

    await clinicMapPage.goto();
    await clinicMapPage.openFilters();

    await clinicMapPage.selectCategoryFilter(AGE_CATEGORIES.ADULTS);
    await clinicMapPage.applyFilters();
    await clinicMapPage.selectFirstClinic();

    await clinicMapPage.expectCategoryInCard(CATEGORY_BADGES.ADULTS);
  });
});
