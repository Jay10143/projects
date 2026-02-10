/**
 * Константы для тестирования страницы ОСАГО с отзывами
 */

export const OSAGO_REVIEWS_CONSTANTS = {
  PATH: '/auto/osago',
  SECTION_TITLE: 'Что говорят наши клиенты',
  READ_MORE_BUTTON_TEXT: 'Читать дальше',
  REVIEW_DATE_PATTERN: /\d{1,2} (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря) \d{4}/,
  REVIEW_AUTHOR_PATTERN: /[А-Яа-яЁё]+/,
  SRAVNI_URL_PART: 'sravni.ru',
} as const;
