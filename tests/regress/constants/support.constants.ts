/**
 * Константы для тестов страницы "Центр помощи"
 */

export const SUPPORT_TEXTS = {
  PAGE_TITLE: 'Центр помощи',
  BANNER_TITLE: 'Операторы поддержки на связи 24/7',
  BANNER_DESCRIPTION_PART1: 'Переходите в личный кабинет',
  BANNER_DESCRIPTION_PART2: 'поможем в чате',
  CHAT_BUTTON: 'Написать в чат',
  OSAGO_SERVICES_BUTTON: 'Перейти',
} as const;

export const SUPPORT_SECTIONS = {
  PERSONAL_ACCOUNT: 'Через личный кабинет',
  OFFICE_AND_AGENT: 'В офисе и через агента',
  FEEDBACK_FORM: 'Через форму обратной связи',
  OTHER_CONTACTS: 'Другие способы связи',
} as const;

export const SUPPORT_URLS = {
  PERSONAL_ACCOUNT: 'https://lk.rgs.ru/',
  PERSONAL_ACCOUNT_EMAIL: 'https://lk.rgs.ru/?login=email',
  FEEDBACK: '/feedback',
  OFFICES: '/karta-ofisov',
  AGENTS: '/karta-ofisov?type=agents',
} as const;

export const SUPPORT_BUTTONS = {
  CHAT: 'Написать в чат',
  PERSONAL_ACCOUNT: 'Личный кабинет',
  WRITE_REQUEST: 'Написать обращение',
  GO_TO_OSAGO: 'Перейти',
} as const;
