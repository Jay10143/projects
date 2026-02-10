import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Единый конфиг для SMOKE + REGRESS + API тестов
 *
 * Переключение через Playwright projects (чекбоксы в UI):
 * - SMOKE › Chrome / Safari — smoke-тесты
 * - REGRESS › Chrome / Safari / Mobile — regression-тесты
 * - API — API-тесты
 *
 * Запуск:
 *   npm run test:smoke         — только smoke (Chrome)
 *   npm run test:regress       — только regress (Chrome)
 *   npm run test:api           — только API
 *   npm run test:ui            — Playwright UI с чекбоксами
 *   npm test                   — все тесты
 */

const baseURL = process.env.BASE_URL || 'https://www.rgs.ru';

export default defineConfig({
  // testDir не указан — у каждого project свой testDir
  forbidOnly: process.env.CI === 'true',
  retries: process.env.CI === 'true' ? 2 : 1,
  workers: process.env.CI === 'true' ? 2 : 4,
  timeout: Number(process.env.TEST_TIMEOUT) || 60000,
  maxFailures: process.env.CI === 'true' ? 10 : undefined,

  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/test-results.json' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }],
    ['allure-playwright', {
      outputFolder: 'allure-results',
      detail: true,
      suiteTitle: true,
      environmentInfo: {
        'Test Environment': process.env.TEST_ENV || 'production',
        'Base URL': baseURL,
        'Node Version': process.version,
      },
    }],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],

  use: {
    baseURL,
    trace: (process.env.TRACE_MODE as 'on' | 'off' | 'retain-on-failure' | 'on-first-retry') || 'retain-on-failure',
    screenshot: (process.env.SCREENSHOT_MODE as 'on' | 'off' | 'only-on-failure') || 'only-on-failure',
    video: (process.env.VIDEO_MODE as 'on' | 'off' | 'retain-on-failure') || 'retain-on-failure',
    ignoreHTTPSErrors: true,
    locale: 'ru-RU',
    timezoneId: 'Europe/Moscow',
  },

  outputDir: 'test-results/',

  expect: {
    timeout: Number(process.env.EXPECT_TIMEOUT) || 10000,
    toHaveScreenshot: { maxDiffPixels: 100, threshold: 0.2 },
    toMatchSnapshot: { maxDiffPixelRatio: 0.1 },
  },

  metadata: {
    project: 'RGS Autotests',
    environment: process.env.TEST_ENV || 'production',
  },

  projects: [
    // ======================== SMOKE PROD ========================
    {
      name: 'SMOKE PROD › Chrome',
      testDir: './tests/smoke',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.rgs.ru',
        viewport: { width: 1920, height: 1080 },
        navigationTimeout: 60000,
        actionTimeout: 15000,
        permissions: ['geolocation'],
        geolocation: { latitude: 55.7558, longitude: 37.6173 },
      },
    },
    {
      name: 'SMOKE PROD › Safari',
      testDir: './tests/smoke',
      use: {
        ...devices['Desktop Safari'],
        baseURL: 'https://www.rgs.ru',
        viewport: { width: 1920, height: 1080 },
        navigationTimeout: 90000,
        actionTimeout: 30000,
        permissions: ['geolocation'],
        geolocation: { latitude: 55.7558, longitude: 37.6173 },
      },
    },

    // ======================== SMOKE TEST ========================
    {
      name: 'SMOKE TEST › Chrome',
      testDir: './tests/smoke',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://rgsru-test.rgs.ru',
        viewport: { width: 1920, height: 1080 },
        navigationTimeout: 60000,
        actionTimeout: 15000,
        permissions: ['geolocation'],
        geolocation: { latitude: 55.7558, longitude: 37.6173 },
      },
    },
    {
      name: 'SMOKE TEST › Safari',
      testDir: './tests/smoke',
      use: {
        ...devices['Desktop Safari'],
        baseURL: 'https://rgsru-test.rgs.ru',
        viewport: { width: 1920, height: 1080 },
        navigationTimeout: 90000,
        actionTimeout: 30000,
        permissions: ['geolocation'],
        geolocation: { latitude: 55.7558, longitude: 37.6173 },
      },
    },

    // ======================== REGRESS ========================
    {
      name: 'REGRESS › Chrome',
      testDir: './tests/regress',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        actionTimeout: Number(process.env.ACTION_TIMEOUT) || 10000,
        navigationTimeout: Number(process.env.NAVIGATION_TIMEOUT) || 30000,
        colorScheme: 'light',
        launchOptions: {
          args: ['--disable-web-security', '--allow-running-insecure-content'],
        },
      },
    },
    {
      name: 'REGRESS › Safari',
      testDir: './tests/regress',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1920, height: 1080 },
        actionTimeout: Number(process.env.ACTION_TIMEOUT) || 10000,
        navigationTimeout: Number(process.env.NAVIGATION_TIMEOUT) || 30000,
        colorScheme: 'light',
      },
    },
    {
      name: 'REGRESS › Mobile Chrome',
      testDir: './tests/regress',
      testMatch: '**/certificate-insurance-payment.spec.ts',
      use: {
        ...devices['Pixel 5'],
        channel: 'chrome',
      },
    },
    {
      name: 'REGRESS › Mobile Safari',
      testDir: './tests/regress',
      testMatch: '**/certificate-insurance-payment.spec.ts',
      use: {
        ...devices['iPhone 13'],
      },
    },

    // ======================== API ========================
    {
      name: 'API',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL || 'https://www-api.rgs.ru',
        actionTimeout: 15000,
        extraHTTPHeaders: {
          'Accept': 'application/json',
          'Accept-Language': 'ru-RU,ru;q=0.9',
        },
      },
    },
  ],
});
