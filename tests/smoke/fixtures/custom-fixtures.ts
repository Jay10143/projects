import { test as base, Page } from '@playwright/test';
import { allure } from 'allure-playwright';

/**
 * Расширенные fixtures для автотестов
 * Предоставляют дополнительную функциональность и автоматический setup/teardown
 */

/**
 * Fixture для автоматического логирования информации о тесте
 */
export const test = base.extend<{
  autoLog: void;
  pageWithScreenshots: Page;
}>({
  /**
   * Автоматическое логирование начала и завершения теста
   */
  autoLog: [async ({}, use, testInfo) => {
    const startTime = Date.now();

    await use();

    const duration = Date.now() - startTime;
    const status = testInfo.status;
    const statusIcon = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⚠️';
  }, { auto: true }],

  /**
   * Page с автоматическими скриншотами при ошибках
   */
  pageWithScreenshots: async ({ page }, use, testInfo) => {
    // Setup: добавляем информацию о тесте в Allure
    await allure.label('project', testInfo.project.name);
    await allure.label('file', testInfo.file);
    
    await use(page);
    
    // Teardown: создаем скриншот при ошибке
    if (testInfo.status !== 'passed') {
      const screenshot = await page.screenshot({ fullPage: true });
      await testInfo.attach('screenshot-on-failure', {
        body: screenshot,
        contentType: 'image/png',
      });
      
      // Добавляем в Allure
      await allure.attachment('Screenshot on Failure', screenshot, 'image/png');

      // Логируем URL и title страницы
      const url = page.url();
      const title = await page.title().catch(() => 'N/A');

      await allure.parameter('URL on failure', url);
      await allure.parameter('Page title', title);
    }
  },
});

/**
 * Fixture для работы с геолокацией
 */
export const testWithLocation = test.extend<{
  geoLocation: { latitude: number; longitude: number };
}>({
  geoLocation: [
    { latitude: 55.7558, longitude: 37.6173 }, // Москва по умолчанию
    { option: true }
  ],
  
  // Автоматически предоставляем разрешение на геолокацию
  context: async ({ context, geoLocation }, use) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation(geoLocation);
    await use(context);
  },
});

/**
 * Fixture для тестов с очисткой данных
 */
export const testWithCleanup = test.extend<{
  cleanup: string[];
}>({
  cleanup: async ({}, use) => {
    const cleanupActions: string[] = [];
    
    await use(cleanupActions);

    // Teardown: выполняем все зарегистрированные действия очистки
    for (const action of cleanupActions) {
      // Cleanup action executed
    }
  },
});

/**
 * Fixture для тестов с таймаутами, адаптированными под браузер
 */
export const testWithAdaptiveTimeout = test.extend<{
  adaptiveTimeout: number;
}>({
  adaptiveTimeout: async ({ browserName }, use) => {
    // WebKit медленнее, увеличиваем timeout
    const timeout = browserName === 'webkit' ? 90000 : 60000;
    await use(timeout);
  },
});

/**
 * Fixture для тестов производительности
 */
export const testWithPerformance = test.extend<{
  performanceMetrics: {
    startTime: number;
    endTime?: number;
    duration?: number;
  };
}>({
  performanceMetrics: async ({}, use) => {
    const metrics: { startTime: number; endTime?: number; duration?: number } = {
      startTime: Date.now(),
    };
    
    await use(metrics);

    metrics.endTime = Date.now();
    metrics.duration = metrics.endTime - metrics.startTime;

    await allure.parameter('Test duration (ms)', metrics.duration.toString());
  },
});

export { expect } from '@playwright/test';
