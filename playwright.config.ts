import { defineConfig, devices } from '@playwright/test';

/**
 * Конфигурация для запуска тестов на разных окружениях
 * 
 * Переменные окружения:
 * - BASE_URL: URL окружения (по умолчанию: https://www.rgs.ru)
 * 
 * Примеры запуска:
 * - npm test (запуск на prod)
 * - npm run test:prod (запуск на prod)
 * - npm run test:test (запуск на test стенде)
 */

// Определяем базовый URL из переменной окружения или используем prod по умолчанию
const baseURL = process.env.BASE_URL || 'https://www.rgs.ru';


export default defineConfig({
  testDir: './tests',
  fullyParallel: true, // ✅ Включаем полный параллелизм
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4, // ✅ 4 воркера локально, 2 в CI
  timeout: 60000,
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }], // Быстрый просмотр результатов
    ['allure-playwright', {
      resultsDir: 'allure-results',
      detail: true, // Автоматическое создание шагов для Playwright API
      suiteTitle: true, // Группировка тестов по файлам
      environmentInfo: {
        'Node.js Version': process.version,
        'Base URL': baseURL,
        'Browser': 'Chrome, Safari',
        'Test Environment': process.env.BASE_URL || 'Production'
      }
    }]
  ],
  use: {
    baseURL: baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1920, height: 1080 },
    // Предоставляем разрешения для карт и геолокации
    permissions: ['geolocation'],
    geolocation: { latitude: 55.7558, longitude: 37.6173 }, // Москва, Красная площадь
  },

  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        navigationTimeout: 60000,
        actionTimeout: 15000,
      },
    },
    {
      name: 'webkit',
      use: { 
        ...devices['Desktop Safari'],
        // Увеличенные timeout для Safari (он медленнее с SPA)
        navigationTimeout: 90000,
        actionTimeout: 30000,
      },
    },
  ],
});
