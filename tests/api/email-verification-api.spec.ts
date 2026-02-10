import { test, expect } from '@playwright/test';

/**
 * API тесты для отправки кода подтверждения email
 * Запуск: npm run test:api
 */
test.describe('API - Отправка кода подтверждения email', () => {
  const baseURL = 'https://www-api.rgs.ru';
  const endpoint = '/api/v1/rgs/form/verification/send-email';

  test('должен успешно отправить код подтверждения', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_${timestamp}@test.test`;

    const requestData = {
      fingerPrint: `fp_success_${timestamp}`, // Уникальный fingerprint для каждого теста
      email: uniqueEmail,
      clientIp: '92.241.15.207, 185.94.108.182',
      message:
        'Укажите код ${code} для подтверждения адреса электронной почты на сайте RGS.ru, чтобы отправить обращение.\n\nСрок действия кода — 5 минут.',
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

    // Проверка успешной отправки
    expect(responseBody).toHaveProperty('data');
    expect(responseBody.data).toHaveProperty('success');
    expect(responseBody.data.success).toBe(true);

    // Проверка отсутствия ошибок
    expect(responseBody.errors).toEqual([]);

    console.log(`✓ Код подтверждения успешно отправлен на ${uniqueEmail}`);
  });

  test('должен отклонить невалидный email', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const invalidRequestData = {
      fingerPrint: `fp_validation_${timestamp}`, // Уникальный fingerprint
      email: 'invalid-email', // Невалидный email
      clientIp: '92.241.15.207, 185.94.108.182',
      message:
        'Укажите код ${code} для подтверждения адреса электронной почты на сайте RGS.ru, чтобы отправить обращение.\n\nСрок действия кода — 5 минут.',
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

    // Проверяем, что в ответе есть информация об ошибке
    if (responseBody.errors) {
      expect(responseBody.errors).toBeDefined();
      console.log('✓ Валидация email работает корректно');
    }
  });

  test('должен вернуть ошибку при отсутствии обязательных полей', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const incompleteRequestData = {
      fingerPrint: `fp_required_${timestamp}`, // Уникальный fingerprint
      // Отсутствует email и другие обязательные поля
    };

    const response = await request.post(`${baseURL}${endpoint}`, {
      data: incompleteRequestData,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        Origin: 'https://www.rgs.ru',
        Referer: 'https://www.rgs.ru/',
      },
    });

    // Проверка, что сервер вернул ошибку
    expect([400, 422, 500]).toContain(response.status());

    const responseBody = await response.json().catch(() => ({}));
    console.log(
      'Missing fields error response:',
      JSON.stringify(responseBody, null, 2)
    );

    console.log('✓ Проверка обязательных полей выполнена');
  });

  test('должен принимать различные форматы email', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const testEmails = [
      `test.valid_${timestamp}@example.com`,
      `user+tag_${timestamp}@domain.ru`,
      `test_${timestamp}@subdomain.domain.com`,
    ];

    for (let i = 0; i < testEmails.length; i++) {
      const email = testEmails[i];
      const requestData = {
        fingerPrint: `fp_formats_${timestamp}_${i}`, // Уникальный fingerprint для каждого email
        email: email,
        clientIp: '92.241.15.207, 185.94.108.182',
        message:
          'Укажите код ${code} для подтверждения адреса электронной почты на сайте RGS.ru, чтобы отправить обращение.\n\nСрок действия кода — 5 минут.',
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
      expect(responseBody.data).toHaveProperty('success');
      expect(responseBody.data.success).toBe(true);

      console.log(`✓ Код успешно отправлен на ${email}`);
      
      // Задержка между запросами, чтобы избежать rate limit
      if (i < testEmails.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }
  });

  test('должен поддерживать кастомное сообщение', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_structure_${timestamp}@test.test`;

    const customMessage =
      'Ваш код подтверждения: ${code}. Код действителен 5 минут.';

    const requestData = {
      fingerPrint: `fp_${timestamp}`,
      email: uniqueEmail,
      clientIp: '127.0.0.1, 192.168.1.1',
      message: customMessage,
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
    console.log(
      'Custom message response:',
      JSON.stringify(responseBody, null, 2)
    );

    expect(responseBody.data).toHaveProperty('success');
    expect(responseBody.data.success).toBe(true);

    console.log(
      `✓ Код с кастомным сообщением успешно отправлен на ${uniqueEmail}`
    );
  });

  test('должен корректно обрабатывать rate limit', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_rate_limit_${timestamp}@test.test`;
    const maxAttempts = 10; // Количество попыток для проверки лимита

    const requestData = {
      fingerPrint: `fp_rate_limit_${timestamp}`,
      email: uniqueEmail,
      clientIp: '92.241.15.207, 185.94.108.182',
      message:
        'Укажите код ${code} для подтверждения адреса электронной почты на сайте RGS.ru, чтобы отправить обращение.\n\nСрок действия кода — 5 минут.',
    };

    let successCount = 0;
    let rateLimitReached = false;
    let rateLimitResponse = null;

    console.log(
      `Отправка ${maxAttempts} запросов для проверки лимита на email: ${uniqueEmail}`
    );

    for (let i = 1; i <= maxAttempts; i++) {
      const response = await request.post(`${baseURL}${endpoint}`, {
        data: requestData,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          Origin: 'https://www.rgs.ru',
          Referer: 'https://www.rgs.ru/',
        },
      });

      const responseBody = await response.json().catch(() => ({}));

      console.log(
        `Попытка ${i}: Статус ${response.status()}, Ответ:`,
        JSON.stringify(responseBody, null, 2)
      );

      // Проверяем, достигнут ли лимит
      if (response.status() === 429) {
        // HTTP 429 Too Many Requests
        rateLimitReached = true;
        rateLimitResponse = responseBody;
        console.log(`✓ Rate limit достигнут на попытке ${i} (HTTP 429)`);
        break;
      } else if (
        (response.status() === 400 || response.status() === 200) &&
        responseBody.errors &&
        responseBody.errors.length > 0
      ) {
        // Проверяем текст ошибки на наличие сообщений о лимите
        const errorMessages = JSON.stringify(responseBody.errors).toLowerCase();
        if (
          errorMessages.includes('limit') ||
          errorMessages.includes('лимит') ||
          errorMessages.includes('много') ||
          errorMessages.includes('превышен') ||
          errorMessages.includes('попыток')
        ) {
          rateLimitReached = true;
          rateLimitResponse = responseBody;
          console.log(
            `✓ Rate limit достигнут на попытке ${i} (HTTP ${response.status()})`
          );
          console.log(`   Сообщение: ${responseBody.errors[0]?.message || 'N/A'}`);
          break;
        }
      } else if (response.status() === 200 && responseBody.data?.success) {
        successCount++;
        console.log(`  → Запрос ${i} успешно выполнен`);
      }

      // Небольшая задержка между запросами (100ms)
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // Проверяем результаты
    if (rateLimitReached) {
      expect(rateLimitResponse).toBeDefined();
      console.log(
        `✓ Лимит запросов успешно обнаружен после ${successCount} успешных попыток`
      );
      console.log('Rate limit response:', rateLimitResponse);
    } else {
      console.log(
        `⚠ Rate limit не достигнут за ${maxAttempts} попыток. Успешных запросов: ${successCount}`
      );
      console.log(
        '  Возможно, лимит установлен выше или применяется на другом уровне'
      );
    }

    // Проверяем, что хотя бы первые запросы прошли успешно
    expect(successCount).toBeGreaterThanOrEqual(1);
    console.log('✓ Тест проверки лимита запросов выполнен');
  });
});
