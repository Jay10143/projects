/**
 * Константы для тестирования блока стоимости запчастей КАСКО
 * Страница: /auto/ekasko
 */

/**
 * Данные марки/модели для тестирования
 */
export interface CarBrandModel {
  brand: string;
  model: string;
}

/**
 * Данные детали для проверки цен
 */
export interface PartPriceData {
  brand: string;
  model: string;
  partName: string;
  startPrice: string;
  endPrice: string;
}

/**
 * Заголовок блока
 */
export const SECTION_HEADING = 'Как увеличилась стоимость запчастей?';

/**
 * Марка и модель по умолчанию для большинства тестов
 */
export const DEFAULT_CAR: CarBrandModel = {
  brand: 'Geely',
  model: 'Monjaro',
};

/**
 * Список доступных марок (частичный, для проверки наличия)
 */
export const EXPECTED_BRANDS = [
  'BMW', 'Changan', 'Chery', 'Geely', 'Haval',
  'Hyundai', 'Kia', 'Lada', 'Lexus', 'Mercedes-Benz', 'Toyota',
];

/**
 * Модели для Geely
 */
export const GEELY_MODELS = ['Atlas / Atlas Pro', 'Monjaro', 'Coolray'];

/**
 * Данные цен для проверки корректности (CS-T2324)
 *
 * Примечание: проверяем только наличие цифр и формат.
 * Конкретные значения могут обновляться на сайте, поэтому
 * используем диапазонную проверку вместо точного совпадения.
 */
export const PRICE_CHECK_DATA: PartPriceData[] = [
  {
    brand: 'BMW',
    model: '3er',
    partName: 'Бампер передний',
    startPrice: '64',
    endPrice: '68',
  },
  {
    brand: 'Changan',
    model: 'UNI-K',
    partName: 'Капот',
    startPrice: '101',
    endPrice: '112',
  },
  {
    brand: 'Lada',
    model: 'VESTA',
    partName: 'Фара передняя правая',
    startPrice: '29',
    endPrice: '32',
  },
];

/**
 * Данные для теста быстрого переключения марок (CS-T2332)
 */
export const SWITCH_CAR: CarBrandModel = {
  brand: 'Toyota',
  model: 'Camry',
};
