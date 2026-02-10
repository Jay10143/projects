import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'playwright-report/**',
      'playwright-api-report/**',
      'test-results/**',
      'allure-results/**',
      'allure-report/**',
    ],
  },
  {
    files: ['**/*.ts'],
    plugins: {
      playwright,
    },
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
      },
    },
    rules: {
      // TypeScript правила
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // Playwright правила
      'playwright/expect-expect': 'error',
      'playwright/no-conditional-in-test': 'warn',
      'playwright/no-element-handle': 'error',
      'playwright/no-eval': 'warn',
      'playwright/no-focused-test': 'error',
      'playwright/no-force-option': 'warn',
      'playwright/no-page-pause': 'error',
      'playwright/no-skipped-test': 'warn',
      'playwright/no-wait-for-timeout': 'warn',
      'playwright/valid-expect': 'error',

      // Общие правила
      'no-console': 'off', // Разрешаем console.log для отладки тестов
      'no-debugger': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      'eqeqeq': ['error', 'always'],
      'curly': ['error', 'all'],
    },
  },
  {
    // Отдельные правила для spec файлов
    files: ['**/*.spec.ts'],
    rules: {
      // В тестах можно использовать any для моков
      '@typescript-eslint/no-explicit-any': 'off',
      // Разрешаем длинные строки в тестах (описания)
      'max-len': 'off',
    },
  }
);
