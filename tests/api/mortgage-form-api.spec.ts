import { test, expect } from '@playwright/test';

/**
 * API тесты для ипотечной формы
 * Запуск: npm run test:api
 */
test.describe('API - Ипотечная форма', () => {
  const baseURL = 'https://www-api.rgs.ru';
  const endpoint = '/api/v1/rgs/appeal/mortgage-form';

  test('должен создать заявку с номером I-xxxxx', async ({ request }) => {
    const requestData = {
      region: {
        title: 'г Москва',
        code: '77',
        client: {
          cityPhoneNumber: '+7 (989) 898-9898',
          email: 'test@test.test',
          firstName: 'тест',
          lastName: 'тест',
          middleName: 'тест',
        },
      },
      ipoteka: {
        bankName: 'ВТБ (вкл. ОТКРЫТИЕ)',
        mortgageCause: 'edit',
      },
      bank: 'ВТБ (вкл. ОТКРЫТИЕ)',
      emailInfo: {
        elementId: 36487,
        propertyId: 788,
        title:
          'Новая заявка с сайта - тест тест тест - Форма заявки по ипотеке - +7 (989) 898-9898',
        description:
          'ФИО: тест тест тест<br>email: test@test.test<br>Номер телефона: +7 (989) 898-9898<br>Регион: г Москва<br>Наименование банка: ВТБ (вкл. ОТКРЫТИЕ)<br>Название другого банка: не указано<br>Причина обращения: edit<br>Комментарий: тестовый комментарий<br>Политика конфиденциальности: true<br>Код региона/города: 77<br>Cтраница сайта: https://www.rgs.ru/property/ipotechnoe-strakhovanie/forma<br>Продукт: Форма заявки по ипотеке<br>',
      },
      outCall: {
        description: 'тестовый комментарий',
      },
      email: 'test@test.test',
      service: {
        code: 'f16a0fcc-30a0-4d9a-b6da-ccfb7e8d41b6',
      },
      wayAddressing: {
        code: 'site',
      },
      formType: 'form-mortgage',
    };

    const response = await request.post(`${baseURL}${endpoint}`, {
      data: requestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-site',
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
        'sec-ch-ua':
          '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
      },
    });

    // Проверка статуса ответа
    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    // Проверка тела ответа
    const responseBody = await response.json();
    console.log('Response body:', JSON.stringify(responseBody, null, 2));

    // Проверка наличия номера заявки в формате I-XXXXXXXX
    expect(responseBody).toHaveProperty('serviceCall');
    expect(responseBody.serviceCall).toHaveProperty('title');
    expect(responseBody.serviceCall.title).toMatch(/^I-\d+$/);

    // Проверка статуса создания
    expect(responseBody.response.status).toBe('created');
    expect(responseBody.response.code).toBe('201');

    // Дополнительная информация в консоль
    console.log(`✓ Заявка успешно создана с номером: ${responseBody.serviceCall.title}`);
  });

  test('должен вернуть ошибку валидации при невалидных данных', async ({
    request,
  }) => {
    const invalidRequestData = {
      region: {
        title: 'г Москва',
        code: '77',
        client: {
          cityPhoneNumber: '', // Пустой телефон
          email: 'invalid-email', // Невалидный email
          firstName: '',
          lastName: '',
          middleName: '',
        },
      },
      formType: 'form-mortgage',
    };

    const response = await request.post(`${baseURL}${endpoint}`, {
      data: invalidRequestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    // Проверка, что сервер вернул ошибку валидации
    expect([400, 422, 500]).toContain(response.status());

    const responseBody = await response.json().catch(() => ({}));
    console.log(
      'Validation error response:',
      JSON.stringify(responseBody, null, 2)
    );
  });

  test('должен создать заявку с уникальными данными', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_${timestamp}@test.test`;
    const uniquePhone = `+7 (900) ${String(timestamp).slice(-7, -4)}-${String(timestamp).slice(-4, -2)}-${String(timestamp).slice(-2)}`;

    const requestData = {
      region: {
        title: 'г Санкт-Петербург',
        code: '78',
        client: {
          cityPhoneNumber: uniquePhone,
          email: uniqueEmail,
          firstName: 'Иван',
          lastName: 'Иванов',
          middleName: 'Иванович',
        },
      },
      ipoteka: {
        bankName: 'Сбербанк',
        mortgageCause: 'new',
      },
      bank: 'Сбербанк',
      emailInfo: {
        elementId: 36487,
        propertyId: 788,
        title: `Новая заявка с сайта - Иван Иванов Иванович - Форма заявки по ипотеке - ${uniquePhone}`,
        description: `ФИО: Иван Иванов Иванович<br>email: ${uniqueEmail}<br>Номер телефона: ${uniquePhone}<br>Регион: г Санкт-Петербург<br>Наименование банка: Сбербанк<br>Название другого банка: не указано<br>Причина обращения: new<br>Комментарий: Тестовая заявка для автотестов<br>Политика конфиденциальности: true<br>Код региона/города: 78<br>Cтраница сайта: https://www.rgs.ru/property/ipotechnoe-strakhovanie/forma<br>Продукт: Форма заявки по ипотеке<br>`,
      },
      outCall: {
        description: 'Тестовая заявка для автотестов',
      },
      email: uniqueEmail,
      service: {
        code: 'f16a0fcc-30a0-4d9a-b6da-ccfb7e8d41b6',
      },
      wayAddressing: {
        code: 'site',
      },
      formType: 'form-mortgage',
    };

    const response = await request.post(`${baseURL}${endpoint}`, {
      data: requestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    expect(response.status()).toBe(200);

    const responseBody = await response.json();
    expect(responseBody.serviceCall).toHaveProperty('title');
    expect(responseBody.serviceCall.title).toMatch(/^I-\d+$/);

    console.log(
      `✓ Заявка создана для ${uniqueEmail}, номер: ${responseBody.serviceCall.title}`
    );
  });
});
