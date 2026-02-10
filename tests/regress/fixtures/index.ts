/**
 * Экспорт fixtures и утилит для тестов
 */

// Custom test и matchers
export {
  test,
  expect,
} from './custom-test';

// Тестовые данные
export {
  DEFAULT_USER,
  INVALID_USER,
  MINIMAL_USER,
  MAX_LENGTH_USER,
  TEST_REGIONS,
  DEFAULT_REGION,
  VALID_FEEDBACK_FORM,
  FEEDBACK_WITH_CLAIM,
  VALID_EMAILS,
  INVALID_EMAILS,
  VALID_PHONES,
  INVALID_PHONES,
  VALID_BIRTH_DATES,
  INVALID_BIRTH_DATES,
  API_ENDPOINTS,
  PAGE_URLS,
  CHATBOT_MESSAGES,
  TIMEOUTS,
  VIEWPORTS,
} from './test-data';
