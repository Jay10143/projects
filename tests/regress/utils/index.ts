/**
 * Экспорт утилит для тестов
 */

export {
  // Генераторы данных
  generateTestEmail,
  generateTestPhone,
  generateBirthDate,
  generateFIO,
  // Сетевые утилиты
  createNetworkErrorMonitor,
  // Утилиты ожидания
  retryAction,
  waitForElementStable,
  // Утилиты форм
  fillField,
  selectFromDropdown,
  // Утилиты скриншотов
  hideDynamicContent,
  // Утилиты дат
  formatDateRu,
  formatDateApi,
  // Утилиты логирования
  logStep,
  logResult,
  // Утилиты браузера
  getBrowserName,
  isSafari,
  isChrome,
} from './test-helpers';
