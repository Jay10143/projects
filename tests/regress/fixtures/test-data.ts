import { UserData, Region, FeedbackFormData } from '../types';

/**
 * Тестовые данные для различных сценариев
 */

// ============ Пользователи ============

/**
 * Стандартный тестовый пользователь
 */
export const DEFAULT_USER: UserData = {
  firstName: 'Тест',
  lastName: 'Тестов',
  middleName: 'Тестович',
  email: 'test@test.test',
  phone: '+7 (999) 999-99-99',
  dateOfBirth: '1990-01-01',
};

/**
 * Пользователь для негативных тестов (невалидные данные)
 */
export const INVALID_USER: Partial<UserData> = {
  firstName: '',
  lastName: '',
  email: 'invalid-email',
  phone: '123',
};

/**
 * Пользователь с минимальными данными
 */
export const MINIMAL_USER: UserData = {
  firstName: 'И',
  lastName: 'И',
  email: 'a@a.ru',
  phone: '+7 (900) 000-00-00',
};

/**
 * Пользователь с максимальными данными
 */
export const MAX_LENGTH_USER: UserData = {
  firstName: 'А'.repeat(50),
  lastName: 'Б'.repeat(50),
  middleName: 'В'.repeat(50),
  email: 'verylongemailaddressfortesting@verylongdomainname.test',
  phone: '+7 (999) 999-99-99',
  dateOfBirth: '1950-01-01',
};

// ============ Регионы ============

/**
 * Список регионов для тестирования
 */
export const TEST_REGIONS: Region[] = [
  { title: 'Москва', code: 77, query: 'Москва' },
  { title: 'Санкт-Петербург', code: 78, query: 'Санкт' },
  { title: 'Екатеринбург', code: 66, query: 'Екатер' },
  { title: 'Новосибирск', code: 54, query: 'Новосиб' },
  { title: 'Ростов-на-Дону', code: 61, query: 'Ростов' },
];

/**
 * Регион по умолчанию
 */
export const DEFAULT_REGION: Region = TEST_REGIONS[0];

// ============ Формы обратной связи ============

/**
 * Валидные данные формы обратной связи
 */
export const VALID_FEEDBACK_FORM: FeedbackFormData = {
  user: DEFAULT_USER,
  region: DEFAULT_REGION,
  policyNumber: '123456789',
  comment: 'Тестовый комментарий для автотеста',
};

/**
 * Данные формы с номером претензии
 */
export const FEEDBACK_WITH_CLAIM: FeedbackFormData = {
  user: DEFAULT_USER,
  region: DEFAULT_REGION,
  policyNumber: '987654321',
  comment: 'Обращение с номером претензии',
  claimNumber: 'CLAIM-12345',
};

// ============ Emails для тестов ============

/**
 * Валидные email-адреса
 */
export const VALID_EMAILS = [
  'test@test.ru',
  'user.name@domain.com',
  'user+tag@domain.org',
  'user123@subdomain.domain.ru',
];

/**
 * Невалидные email-адреса
 */
export const INVALID_EMAILS = [
  'invalid-email',
  '@domain.com',
  'user@',
  'user@.com',
  'user@domain',
  '',
];

// ============ Телефоны для тестов ============

/**
 * Валидные телефоны
 */
export const VALID_PHONES = [
  '+7 (999) 999-99-99',
  '+7 (900) 123-45-67',
  '8 (495) 926-99-77',
  '0530',
];

/**
 * Невалидные телефоны
 */
export const INVALID_PHONES = [
  '123',
  'phone',
  '+7 (000) 000-00-00',
  '',
];

// ============ Даты для тестов ============

/**
 * Валидные даты рождения
 */
export const VALID_BIRTH_DATES = [
  '1990-01-01',
  '1985-06-15',
  '1970-12-31',
  '2000-03-20',
];

/**
 * Невалидные даты рождения
 */
export const INVALID_BIRTH_DATES = [
  '2025-01-01', // Будущая дата
  '1900-01-01', // Слишком старая дата
  '2010-01-01', // Несовершеннолетний
];

// ============ API Endpoints ============

/**
 * Endpoints для API тестов
 */
export const API_ENDPOINTS = {
  FEEDBACK_FORM: '/api/v1/rgs/appeal/feedback-form',
  MORTGAGE_FORM: '/api/v1/rgs/mortgage-insurance-form',
  EMAIL_VERIFICATION: '/api/v1/rgs/email/send-code',
  EMAIL_CHECK: '/api/v1/rgs/email/check-code',
  CHATBOT_START: '/api/v1/rgs/nano/startDialog',
  CHATBOT_SEND: '/api/v1/rgs/nano/sendEvent',
  CHATBOT_RESPONSE: '/api/v1/rgs/nano/getResponse',
} as const;

// ============ URL страниц ============

/**
 * URL страниц для навигации
 */
export const PAGE_URLS = {
  MAIN: '/main',
  MAINB: '/mainb',
  FEEDBACK: '/feedback',
  SUPPORT: '/support',
  AUTO: '/auto',
  OSAGO: '/auto/osago',
  HEALTH: '/health',
  CLINIC_MAP: '/health/zashchita-ot-kleshcha',
  PROPERTY: '/property',
  TRAVELS: '/travels',
  PETS: '/pets',
  BUSINESS: '/for-companies',
  VIP: '/rgs-club',
  COOKIE_POLICY: '/about/cookie-policy',
  MOBILE_APP: '/rgsapp',
  PERSONAL_ACCOUNT: 'https://lk.rgs.ru',
} as const;

// ============ Сообщения для чатбота ============

/**
 * Тестовые сообщения для чатбота
 */
export const CHATBOT_MESSAGES = {
  GREETING: 'привет',
  OSAGO: 'осаго',
  HELP: 'помощь',
  KASKO: 'каско',
  HEALTH: 'здоровье',
};

// ============ Таймауты ============

/**
 * Таймауты для различных операций
 */
export const TIMEOUTS = {
  DEFAULT: 10000,
  NAVIGATION: 30000,
  API: 15000,
  ANIMATION: 500,
  POLLING: 100,
} as const;

// ============ Viewport размеры ============

/**
 * Размеры viewport для разных устройств
 */
export const VIEWPORTS = {
  DESKTOP: { width: 1920, height: 1080 },
  LAPTOP: { width: 1366, height: 768 },
  TABLET: { width: 768, height: 1024 },
  MOBILE: { width: 375, height: 812 },
  MOBILE_ANDROID: { width: 360, height: 800 },
} as const;
