import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true, // ✅ Включаем полный параллелизм
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4, // ✅ 4 воркера локально, 2 в CI
  timeout: 60000,
  reporter: [
    // HTML reporter убран - используем только Allure
    ['allure-playwright', { outputFolder: 'allure-results' }]
  ],
  use: {
    baseURL: 'https://www.rgs.ru',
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

