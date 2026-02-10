import { test, expect } from './fixtures/custom-test';
import { BURGER_MENU_BLOCKS } from './constants/main.constants';

/**
 * Тест-кейсы для бургер-меню
 *
 * Покрытие:
 * - Открытие бургер-меню
 * - Проверка отображения всех блоков меню
 */
test.describe('Бургер-меню', () => {
  test.beforeEach(async ({ mainPage }) => {
    await mainPage.goto();
  });

  test('должно отображать все навигационные блоки при открытии', async ({ mainPage, networkMonitor }) => {
    // Шаг 1: Проверить видимость кнопки бургер-меню
    await test.step('Проверить видимость кнопки бургер-меню', async () => {
      await expect(mainPage.burgerMenuButton).toBeVisible();
    });

    // Шаг 2: Кликнуть по бургер-меню
    await test.step('Кликнуть по бургер-меню в левом верхнем углу', async () => {
      await mainPage.clickBurgerMenuButton();
    });

    // Шаг 3: Проверить, что меню открылось
    await test.step('Проверить, что меню открылось', async () => {
      await expect(mainPage.policyActionsBlock).toBeVisible();
    });

    // Шаг 4: Проверить отображение блока "Действия с полисом"
    await test.step(`Проверить отображение блока "${BURGER_MENU_BLOCKS.POLICY_ACTIONS}"`, async () => {
      await expect(mainPage.policyActionsBlock).toBeVisible();
      await expect(mainPage.policyActionsBlock).toHaveText(BURGER_MENU_BLOCKS.POLICY_ACTIONS);
    });

    // Шаг 5: Проверить отображение блока "Личный кабинет"
    await test.step(`Проверить отображение блока "${BURGER_MENU_BLOCKS.PERSONAL_ACCOUNT}"`, async () => {
      await expect(mainPage.personalAccountBlock).toBeVisible();
      await expect(mainPage.personalAccountBlock).toHaveText(BURGER_MENU_BLOCKS.PERSONAL_ACCOUNT);
    });

    // Шаг 6: Проверить отображение блока "Приложение Росгосстрах"
    await test.step(`Проверить отображение блока "${BURGER_MENU_BLOCKS.MOBILE_APP}"`, async () => {
      await expect(mainPage.mobileAppBlock).toBeVisible();
      await expect(mainPage.mobileAppBlock).toHaveText(BURGER_MENU_BLOCKS.MOBILE_APP);
    });

    // Шаг 7: Проверить отображение блока "Связь с компанией"
    await test.step(`Проверить отображение блока "${BURGER_MENU_BLOCKS.CONTACT}"`, async () => {
      await expect(mainPage.contactBlock).toBeVisible();
      await expect(mainPage.contactBlock).toHaveText(BURGER_MENU_BLOCKS.CONTACT);
    });

    // Шаг 8: Проверить отображение блока "Офисы и агенты на карте"
    await test.step(`Проверить отображение блока "${BURGER_MENU_BLOCKS.OFFICES_AND_AGENTS}"`, async () => {
      await expect(mainPage.officesAndAgentsBlock).toBeVisible();
      await expect(mainPage.officesAndAgentsBlock).toHaveText(BURGER_MENU_BLOCKS.OFFICES_AND_AGENTS);
    });

    // Шаг 9: Проверить отображение блока "О компании"
    await test.step(`Проверить отображение блока "${BURGER_MENU_BLOCKS.ABOUT_COMPANY}"`, async () => {
      await expect(mainPage.aboutCompanyBlock).toBeVisible();
      await expect(mainPage.aboutCompanyBlock).toHaveText(BURGER_MENU_BLOCKS.ABOUT_COMPANY);
    });

    // Шаг 10: Проверить отсутствие сетевых ошибок
    await test.step('Проверить отсутствие сетевых ошибок', async () => {
      networkMonitor.expectNoErrors();
    });
  });
});
