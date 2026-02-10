/**
 * Константы для тестирования карусели карточек на главной странице
 */

/**
 * Тип карточки карусели
 */
export type CarouselCard = {
  name: string;
  url: string;
  description: string;
  external?: boolean;
};

/**
 * Карточки в карусели с их URL
 */
export const CAROUSEL_CARDS: CarouselCard[] = [
  {
    name: 'Полное каско для вашего авто',
    url: '/auto/ekasko',
    description: 'от 17 000 ₽ в год',
  },
  {
    name: 'ОСАГО на почту за 5 минут',
    url: '/auto/osago',
    description: 'Купите полис без визита в офис',
  },
  {
    name: 'Мини-каско с техпомощью',
    url: '/auto/kasko-professional',
    description: 'На случай ДТП с водителем без ОСАГО',
  },
  {
    name: 'Сервисы ОСАГО в личном кабинете',
    url: 'https://lk.rgs.ru',
    description: 'Внести изменения, заявить о ДТП, отследить статус',
    external: true,
  },
  {
    name: 'Продлите договор страхования',
    url: '/landing/prodlenie-polisa',
    description: 'Выбрать удобный способ',
  },
];

/**
 * Селекторы для элементов карусели
 */
export const CAROUSEL_SELECTORS = {
  CARD_CONTAINER: 'generic[ref^=e]', // generic контейнер с карточками
  CARD_LINK: 'a[href]', // Ссылка карточки
} as const;
