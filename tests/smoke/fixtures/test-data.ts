/**
 * Тестовые данные для автотестов
 * Централизованное хранение всех тестовых данных
 */

/**
 * Генератор тестовых данных
 */
export class TestDataGenerator {
  /**
   * Генерация уникального email адреса
   */
  static generateEmail(prefix: string = 'test'): string {
    const timestamp = Date.now();
    return `${prefix}-${timestamp}@example.com`;
  }

  /**
   * Генерация случайного номера телефона
   */
  static generatePhoneNumber(): string {
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const firstPart = Math.floor(Math.random() * 900) + 100;
    const secondPart = Math.floor(Math.random() * 9000) + 1000;
    return `+7${areaCode}${firstPart}${secondPart}`;
  }

  /**
   * Генерация случайного ИНН
   */
  static generateINN(): string {
    return Math.floor(Math.random() * 900000000000) + 100000000000 + '';
  }

  /**
   * Генерация случайного номера дела
   */
  static generateCaseNumber(): string {
    return Math.floor(Math.random() * 900000) + 100000 + '';
  }

  /**
   * Генерация случайного имени
   */
  static generateName(): string {
    const names = ['Иван', 'Петр', 'Сергей', 'Алексей', 'Михаил', 'Дмитрий'];
    return names[Math.floor(Math.random() * names.length)];
  }
}

/**
 * Константы для тестовых данных
 */
export const TestData = {
  // Email данные
  email: {
    valid: TestDataGenerator.generateEmail('valid'),
    invalid: 'invalid-email',
    temporary: TestDataGenerator.generateEmail('temp'),
  },

  // Данные форм
  forms: {
    brokerCheck: {
      name: 'Тест',
      inn: '7707067683',
    },
    caseStatus: {
      caseNumber: '123456',
      policyNumber: '987654',
    },
    mortgageForm: {
      phone: TestDataGenerator.generatePhoneNumber(),
      email: TestDataGenerator.generateEmail('mortgage'),
    },
    documentCheck: {
      caseNumber: TestDataGenerator.generateCaseNumber(),
    },
  },

  // Данные компании (РГС)
  company: {
    inn: '7707067683',
    kpp: ['773001001', '997950001'],
    name: 'ПАО СК «Росгосстрах»',
  },

  // URL пути (используйте относительные пути с baseURL из playwright.config.ts)
  urls: {
    feedback: '/feedback',
    support: '/support',
    insuranceCase: '/insurance-case',
    main: '/',
    certificateInsurancePayment: '/certificate-insurance-payment',
    aboutDocuments: '/about/dokumenty/pravila-strakhovaniya-i-strakhovye-tarify',
    dosudebnye: '/about/dosudebnye-pretenzii',
  },

  // Данные для поиска офисов
  locations: {
    moscow: {
      latitude: 55.7558,
      longitude: 37.6173,
      name: 'Москва, Красная площадь',
    },
    krasnodar: {
      name: 'краснодар',
      expectedOffice: 'Дирекция филиала ПАО СК «Росгосстрах» в Краснодарском крае',
    },
  },

  // Ожидаемые тексты на страницах
  expectedContent: {
    policy: 'политика',
    ombudsman: 'уполномоченн',
    insurance: 'страхован',
    contacts: 'контакт',
    rules: 'правила страхования',
    feedback: 'обратной связи',
    pretensions: 'претензи',
    documents: 'документ',
  },

  // Данные для проверки страхового случая
  insuranceCase: {
    banners: [
      { linkName: 'Квартира<br>Дом', expectedHeading: 'Недвижимость' },
      { linkName: 'Автомобиль', expectedHeading: 'Автомобиль' },
      { linkName: 'Здоровье', expectedHeading: 'Здоровье', exact: true },
      { linkName: 'Путешествия', expectedHeading: null },
      { linkName: 'Животные', expectedHeading: 'Животные', exact: true },
      { linkName: 'Ипотечное страхование', expectedHeading: 'Страхование заемщиков ипотечных кредитов' },
      { linkName: 'Портативная техника', expectedHeading: 'Портативная техника' },
      { linkName: 'Общественный транспорт<br', expectedHeading: 'Происшествия в общественном транспорте (ОСГОП)' },
      { linkName: 'Ответственность врачей и&nbsp', expectedHeading: 'Ответственность врачей и иных медицинских работников' },
    ],
  },

  // Данные для GraphQL тестов
  graphql: {
    url: 'www-api.rgs.ru/graphql',
    expectedTopicOptions: [
      'Полис страхования',
      'Страховой случай',
      'Качество обслуживания',
      'Личный кабинет',
      'Предложение',
      'Благодарность',
      'Другое'
    ],
  },

  // Таймауты для различных операций
  timeouts: {
    short: 3000,
    medium: 5000,
    long: 10000,
    extraLong: 30000,
    navigation: {
      chromium: 60000,
      webkit: 90000,
    },
  },
};

/**
 * Валидаторы тестовых данных
 */
export class TestDataValidator {
  /**
   * Проверка валидности email
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Проверка валидности ИНН
   */
  static isValidINN(inn: string): boolean {
    return /^\d{10}$|^\d{12}$/.test(inn);
  }

  /**
   * Проверка валидности телефона
   */
  static isValidPhone(phone: string): boolean {
    return /^\+7\d{10}$/.test(phone);
  }
}
