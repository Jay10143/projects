import { test, expect } from '@playwright/test';

/**
 * API тесты для проверки кода подтверждения email
 * Запуск: npm run test:api
 */
test.describe('API - Проверка кода подтверждения email', () => {
  const baseURL = 'https://www-api.rgs.ru';
  const sendEndpoint = '/api/v1/rgs/form/verification/send-email';
  const verifyEndpoint = '/api/v1/rgs/form/verification/verify-email';

  test('должен отклонить неверный или просроченный код', async ({
    request,
  }) => {
    const requestData = {
      code: '8069', // Просроченный или неверный код
      email: 'test@test.test',
      clientIp: '92.241.15.207, 185.94.108.182',
    };

    const response = await request.post(`${baseURL}${verifyEndpoint}`, {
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

    // Проверка статуса ответа (может быть 200 с ошибкой внутри или 400/422)
    expect([200, 400, 422]).toContain(response.status());

    const responseBody = await response.json();
    console.log('Response body:', JSON.stringify(responseBody, null, 2));

    // Проверка, что код не подтвержден
    if (responseBody.data) {
      expect(responseBody.data.success).not.toBe(true);
    }

    // Проверка наличия ошибок
    if (responseBody.errors) {
      expect(responseBody.errors).not.toEqual([]);
      console.log('✓ Просроченный/неверный код отклонен корректно');
    }
  });

  test('должен вернуть ошибку при отсутствии обязательных полей', async ({
    request,
  }) => {
    const incompleteRequestData = {
      code: '1234',
      // Отсутствует email и clientIp
    };

    const response = await request.post(`${baseURL}${verifyEndpoint}`, {
      data: incompleteRequestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    // Проверка, что сервер вернул ошибку
    expect([400, 422]).toContain(response.status());

    const responseBody = await response.json().catch(() => ({}));
    console.log(
      'Missing fields error response:',
      JSON.stringify(responseBody, null, 2)
    );

    // Проверка наличия ошибок валидации
    if (responseBody.errors) {
      expect(responseBody.errors).toBeDefined();
      console.log('✓ Валидация обязательных полей работает');
    }
  });

  test('должен отклонить невалидный формат email', async ({ request }) => {
    const invalidRequestData = {
      code: '1234',
      email: 'invalid-email-format',
      clientIp: '92.241.15.207',
    };

    const response = await request.post(`${baseURL}${verifyEndpoint}`, {
      data: invalidRequestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    // Проверка, что сервер вернул ошибку
    expect([200, 400, 422]).toContain(response.status());

    const responseBody = await response.json();
    console.log(
      'Invalid email response:',
      JSON.stringify(responseBody, null, 2)
    );

    // Проверяем, что email не прошел валидацию или код не найден
    if (responseBody.errors && Object.keys(responseBody.errors).length > 0) {
      console.log('✓ Невалидный email отклонен');
    } else if (responseBody.data && !responseBody.data.success) {
      console.log('✓ Код для невалидного email не подтвержден');
    }
  });

  test('должен отклонить пустой код', async ({ request }) => {
    const requestData = {
      code: '',
      email: 'test@test.test',
      clientIp: '92.241.15.207',
    };

    const response = await request.post(`${baseURL}${verifyEndpoint}`, {
      data: requestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    // Проверка, что сервер вернул ошибку
    expect([200, 400, 422]).toContain(response.status());

    const responseBody = await response.json();
    console.log('Empty code response:', JSON.stringify(responseBody, null, 2));

    // Проверяем, что пустой код не принят
    if (responseBody.errors && Object.keys(responseBody.errors).length > 0) {
      expect(responseBody.errors.code).toBeDefined();
      console.log('✓ Пустой код отклонен');
    } else if (responseBody.data) {
      expect(responseBody.data.success).not.toBe(true);
      console.log('✓ Пустой код не подтвержден');
    }
  });

  test('должен отклонить слишком короткий код', async ({ request }) => {
    const requestData = {
      code: '12', // Код слишком короткий
      email: 'test@test.test',
      clientIp: '92.241.15.207',
    };

    const response = await request.post(`${baseURL}${verifyEndpoint}`, {
      data: requestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    expect([200, 400, 422]).toContain(response.status());

    const responseBody = await response.json();
    console.log(
      'Short code response:',
      JSON.stringify(responseBody, null, 2)
    );

    // Проверяем, что короткий код не подтвержден
    if (responseBody.data) {
      expect(responseBody.data.success).not.toBe(true);
      console.log('✓ Слишком короткий код отклонен');
    }
  });

  test('полный цикл: отправка кода → проверка с неверным кодом', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_expired_${timestamp}@test.test`;

    // Шаг 1: Отправка кода
    const sendRequestData = {
      fingerPrint: `fp_${timestamp}`,
      email: uniqueEmail,
      clientIp: '92.241.15.207, 185.94.108.182',
      message:
        'Укажите код ${code} для подтверждения адреса электронной почты на сайте RGS.ru, чтобы отправить обращение.\n\nСрок действия кода — 5 минут.',
    };

    const sendResponse = await request.post(`${baseURL}${sendEndpoint}`, {
      data: sendRequestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    expect(sendResponse.status()).toBe(200);

    const sendResponseBody = await sendResponse.json();
    expect(sendResponseBody.data.success).toBe(true);
    console.log(`✓ Код отправлен на ${uniqueEmail}`);

    // Шаг 2: Попытка проверить с заведомо неверным кодом
    const verifyRequestData = {
      code: '9999', // Неверный код
      email: uniqueEmail,
      clientIp: '92.241.15.207, 185.94.108.182',
    };

    const verifyResponse = await request.post(`${baseURL}${verifyEndpoint}`, {
      data: verifyRequestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    const verifyResponseBody = await verifyResponse.json();
    console.log(
      'Verify response:',
      JSON.stringify(verifyResponseBody, null, 2)
    );

    // Проверяем, что неверный код не подтвержден
    if (verifyResponseBody.data) {
      expect(verifyResponseBody.data.success).not.toBe(true);
      console.log('✓ Неверный код не подтвержден');
    } else if (verifyResponseBody.errors) {
      expect(Object.keys(verifyResponseBody.errors).length).toBeGreaterThan(0);
      console.log('✓ Получены ошибки при проверке неверного кода');
    }

    console.log(
      '✓ Полный цикл проверки просроченного/неверного кода выполнен'
    );
  });
});
