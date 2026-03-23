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

// ============ Типы для телефонов ============

/**
 * Тип телефона
 */
export type PhoneType = 'international' | 'short' | 'tollFree';

// ============ Типы для теста ============

/**
 * Результат сетевого мониторинга
 */
export interface NetworkError {
  status: number;
  url: string;
}
