/**
 * Константы для тестов карты клиник
 */

export const SERVICES = {
  VIRULENCE: 'Исследование клеща на вирулентность',
  TICK_REMOVAL: 'Удаление клеща',
  BLOOD_TEST: 'Исследование крови методом ИФА',
  TRAUMATOLOGIST: 'Травматолог',
  INFECTIONIST: 'Инфекционист',
  EMERGENCY_IMMUNIZATION: 'Экстренная иммунизация',
} as const;

export const AGE_CATEGORIES = {
  CHILDREN: 'Дети (0-13 лет)',
  TEENAGERS: 'Подростки (14-17 лет)',
  ADULTS: 'Взрослые (18+)',
} as const;

export const CATEGORY_BADGES = {
  CHILDREN: 'Дети',
  TEENAGERS: 'Подростки',
  ADULTS: 'Взрослые',
} as const;

export const SECTIONS = {
  SERVICES: 'Услуги',
  ADDRESS: 'Адрес',
} as const;

export const REGIONS = {
  ROSTOV: {
    QUERY: 'Ростов',
    FULL_NAME: 'г Ростов-на-Дону',
  },
  MOSCOW: {
    QUERY: 'Москва',
    FULL_NAME: 'г Москва',
  },
} as const;
