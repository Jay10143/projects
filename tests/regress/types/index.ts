/**
 * Общие типы для проекта автотестов
 */

// ============ Типы для тестовых данных ============

/**
 * Данные пользователя для форм
 */
export interface UserData {
  firstName: string;
  lastName: string;
  middleName?: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
}

/**
 * Данные региона
 */
export interface Region {
  title: string;
  code: number;
  query?: string;
}

/**
 * Данные формы обратной связи
 */
export interface FeedbackFormData {
  user: UserData;
  region: Region;
  policyNumber?: string;
  comment: string;
  claimNumber?: string;
}

/**
 * Данные ипотечной формы
 */
export interface MortgageFormData {
  user: UserData;
  propertyAddress: string;
  loanAmount: number;
  bankName: string;
}

// ============ Типы для конфигурации ============

/**
 * Конфигурация окружения
 */
export interface EnvironmentConfig {
  baseUrl: string;
  apiUrl: string;
  timeout: number;
}

/**
 * Типы окружений
 */
export type Environment = 'production' | 'staging' | 'development';

// ============ Типы для навигации ============

/**
 * Элемент меню
 */
export interface MenuItem {
  name: string;
  url: string;
  children?: MenuItem[];
}

/**
 * Категория в хедере
 */
export interface HeaderCategory {
  name: string;
  url: string;
}

// ============ Типы для карусели ============

/**
 * Карточка карусели
 */
export interface CarouselCard {
  name: string;
  url: string;
  description?: string;
  external?: boolean;
}

// ============ Типы для фильтров ============

/**
 * Опция фильтра
 */
export interface FilterOption {
  label: string;
  value: string;
}

/**
 * Состояние фильтров
 */
export interface FilterState {
  services?: string[];
  categories?: string[];
  region?: Region;
}

// ============ Типы для клиник ============

/**
 * Информация о клинике
 */
export interface Clinic {
  name: string;
  address: string;
  services: string[];
  ageCategories: string[];
  phone?: string;
}

// ============ Типы для отзывов ============

/**
 * Отзыв клиента
 */
export interface Review {
  author: string;
  date: string;
  rating: number;
  text: string;
  source?: string;
}

// ============ Типы для API ============

/**
 * Базовый ответ API
 */
export interface ApiResponse<T = unknown> {
  status: number;
  statusText: string;
  data: T;
}

/**
 * Ошибка API
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

/**
 * Ответ формы обратной связи
 */
export interface FeedbackFormResponse {
  serviceCall: {
    title: string;
  };
  response: {
    status: string;
    code: string;
  };
}

// ============ Типы для телефонов ============

/**
 * Телефонный номер
 */
export interface PhoneNumber {
  text: string;
  href: string;
  description?: string;
}

/**
 * Тип телефона
 */
export type PhoneType = 'international' | 'short' | 'tollFree';

// ============ Типы для теста ============

/**
 * Результат теста hover
 */
export interface HoverTestResult {
  hasEffect: boolean;
  cursorStyle: string;
}

/**
 * Результат сетевого мониторинга
 */
export interface NetworkError {
  status: number;
  url: string;
}

// ============ Utility Types ============

/**
 * Делает все поля обязательными
 */
export type RequiredFields<T> = {
  [P in keyof T]-?: T[P];
};

/**
 * Делает указанные поля обязательными
 */
export type RequireSome<T, K extends keyof T> = T & Required<Pick<T, K>>;
