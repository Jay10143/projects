import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

// Загружаем переменные окружения из .env файла
dotenv.config();

/**
 * Конфигурация для API тестов
 * Запуск: npm run test:api
 */
export default defineConfig({
  testDir: './tests/api',
  
  // Максимальное время для всех тестов
  globalTimeout: 60000,
  
  // Таймаут для одного теста
  timeout: 30000,
  
  // Полностью параллельный запуск
  fullyParallel: true,
  
  // Запретить .only в CI
  forbidOnly: process.env.CI === 'true',

  // Количество повторов при падении (отключено)
  retries: 0,

  // Количество воркеров
  // Уменьшаем для API тестов, чтобы избежать rate limiting и перегрузки сервера
  workers: process.env.CI === 'true' ? 1 : (process.env.WORKERS ? Number(process.env.WORKERS) : 4),
  
  // Репортеры
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/api-results.json' }],
    // Allure 3 для детальных отчетов
    ['allure-playwright', {
      outputFolder: 'allure-results',
      detail: true,
      suiteTitle: false,
      environmentInfo: {
        'Test Environment': process.env.TEST_ENV || 'production',
        'API Base URL': process.env.API_BASE_URL || 'https://www-api.rgs.ru',
        'Node Version': process.version,
      },
    }],
    ['html', { outputFolder: 'playwright-api-report', open: 'never' }],
  ],

  // Общие настройки для API тестов
  use: {
    // Базовый URL для API
    baseURL: process.env.API_BASE_URL || 'https://www-api.rgs.ru',
    
    // Таймауты для API запросов
    actionTimeout: 15000,
    
    // Игнорировать HTTPS ошибки (если нужно для тестовых окружений)
    ignoreHTTPSErrors: false,
    
    // Трейсинг для отладки
    trace: 'on-first-retry',
    
    // Дополнительные HTTP заголовки (если нужны)
    extraHTTPHeaders: {
      'Accept': 'application/json',
      'Accept-Language': 'ru-RU,ru;q=0.9',
    },
  },

  // Проекты для API тестов (без браузеров)
  projects: [
    {
      name: 'api-tests',
      testMatch: '**/*.spec.ts',
    },
  ],
});
