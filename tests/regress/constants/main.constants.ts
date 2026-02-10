/**
 * Константы для тестирования главной страницы
 */

/**
 * URL-адреса для навигации
 */
export const MAIN_URLS = {
  MAIN: '/main',
  AUTO: '/auto',
  PROPERTY: '/property',
  HEALTH: '/health',
  TRAVELS: '/travels',
  PETS: '/pets',
  BUSINESS: '/for-companies',
  VIP: '/rgs-club',
  COOKIE_POLICY: '/about/cookie-policy',
  MOBILE_APP: '/rgsapp',
} as const;

/**
 * Названия категорий в хедере
 */
export const HEADER_CATEGORIES = {
  AUTO: 'Авто',
  PROPERTY: 'Имущество',
  HEALTH: 'Здоровье',
  TRAVELS: 'Путешествия',
  PETS: 'Питомцы',
  BUSINESS: 'Бизнесу',
  VIP: 'VIP',
} as const;

/**
 * Список категорий для тестирования
 */
export const CATEGORIES_TO_TEST = [
  { name: HEADER_CATEGORIES.AUTO, url: MAIN_URLS.AUTO },
  { name: HEADER_CATEGORIES.PROPERTY, url: MAIN_URLS.PROPERTY },
  { name: HEADER_CATEGORIES.HEALTH, url: MAIN_URLS.HEALTH },
  { name: HEADER_CATEGORIES.TRAVELS, url: MAIN_URLS.TRAVELS },
  { name: HEADER_CATEGORIES.PETS, url: MAIN_URLS.PETS },
  { name: HEADER_CATEGORIES.BUSINESS, url: MAIN_URLS.BUSINESS },
  { name: HEADER_CATEGORIES.VIP, url: MAIN_URLS.VIP },
] as const;

/**
 * Телефонные номера в футере
 */
export const FOOTER_PHONES = {
  INTERNATIONAL: {
    text: '8 (495) 926-99-77',
    href: 'tel:+74959269977',
    description: 'Для звонков из-за границы',
  },
  SHORT: {
    text: '0530',
    href: 'tel:0530',
    description: 'Контакт-центр по России 24/7, бесплатно с мобильного',
  },
  TOLL_FREE: {
    text: '8 (800) 200-09-00',
    href: 'tel:88002000900',
    description: 'Контакт-центр по России 24/7, звонок бесплатный',
  },
} as const;

/**
 * Блоки бургер-меню
 */
export const BURGER_MENU_BLOCKS = {
  POLICY_ACTIONS: 'Действия с полисом',
  PERSONAL_ACCOUNT: 'Личный кабинет',
  MOBILE_APP: 'Приложение Росгосстрах',
  CONTACT: 'Связь с компанией',
  OFFICES_AND_AGENTS: 'Офисы и агенты на карте',
  ABOUT_COMPANY: 'О компании',
} as const;
