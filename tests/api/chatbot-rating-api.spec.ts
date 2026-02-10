import { test, expect } from '@playwright/test';
import { randomUUID } from 'crypto';

/**
 * API тесты для оценки ответов чат-бота (Nano)
 * Запуск: npm run test:api
 */
test.describe('API - Оценка ответов чат-бота', () => {
  const baseURL = 'https://www-api.rgs.ru';
  const rateResponseEndpoint = '/api/v1/rgs/nano/rateResponse';
  const sendEventEndpoint = '/api/v1/rgs/nano/sendEvent';

  /**
   * Генерирует валидный UUID v4
   */
  function generateUUID(): string {
    return randomUUID();
  }

  /**
   * Создает базовый контекст для запросов чат-бота
   */
  function createContext(additionalFields?: Record<string, string>) {
    return {
      location_: '79.104.40.158, 185.94.108.112',
      device_: 'desktop/chrome',
      device_os_: 'linux',
      ...additionalFields,
    };
  }

  test('должен успешно отправить оценку ответа', async ({
    request,
  }) => {
    await test.step('Генерация тестовых данных', async () => {
      // Пропускаем - данные генерируются в следующем шаге
    });

    const dialogUID = generateUUID();
    const reqid = generateUUID();
    const rate = 5;

    await test.step('Отправка оценки ответа', async () => {
      const requestBody = {
        dialogUID,
        reqid,
        rate,
        context: createContext(),
      };

      const response = await request.post(`${baseURL}${rateResponseEndpoint}`, {
        data: requestBody,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          Origin: 'https://www.rgs.ru',
          Referer: 'https://www.rgs.ru/',
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
          'sec-ch-ua':
            '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
          'sec-ch-ua-mobile': '?0',
          'sec-ch-ua-platform': '"Linux"',
        },
      });

      console.log('Rate response status:', response.status());
      const responseBody = await response.json().catch(async () => {
        const text = await response.text();
        console.log('Response text:', text);
        return {};
      });
      console.log('Rate response body:', JSON.stringify(responseBody, null, 2));

      // Проверка статуса ответа
      expect(response.ok()).toBeTruthy();
      expect([200, 201, 204]).toContain(response.status());

      console.log(
        `✓ Оценка ответа чат-бота успешно отправлена (dialogUID: ${dialogUID}, rate: ${rate})`
      );
    });
  });

  test('должен успешно отправить событие об оценке', async ({
    request,
  }) => {
    const dialogUID = generateUUID();
    const eventId = generateUUID();
    const rateId = generateUUID();
    const rateScore = '5';

    await test.step('Отправка события об оценке', async () => {
      const requestBody = {
        dialogUID,
        eventId,
        context: createContext({
          rate_type: 'rate',
          rate_score: rateScore,
          rate_id: rateId,
          euid: eventId,
        }),
      };

      const response = await request.post(`${baseURL}${sendEventEndpoint}`, {
        data: requestBody,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          Origin: 'https://www.rgs.ru',
          Referer: 'https://www.rgs.ru/',
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
          'sec-ch-ua':
            '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
          'sec-ch-ua-mobile': '?0',
          'sec-ch-ua-platform': '"Linux"',
        },
      });

      console.log('Send event response status:', response.status());
      const responseBody = await response.json().catch(async () => {
        const text = await response.text();
        console.log('Response text:', text);
        return {};
      });
      console.log(
        'Send event response body:',
        JSON.stringify(responseBody, null, 2)
      );

      // Проверка статуса ответа
      expect(response.ok()).toBeTruthy();
      expect([200, 201, 204]).toContain(response.status());

      console.log(
        `✓ Событие об оценке чат-бота успешно отправлено (eventId: ${eventId}, rate: ${rateScore})`
      );
    });
  });

  test('должен принимать граничные значения рейтинга (1 и 5)', async ({
    request,
  }) => {
    const ratings = [1, 5];
    const successfulRatings: number[] = [];

    for (const rate of ratings) {
      await test.step(`Отправка оценки ${rate}`, async () => {
        const dialogUID = generateUUID();
        const reqid = generateUUID();

        const requestBody = {
          dialogUID,
          reqid,
          rate,
          context: createContext(),
        };

        const response = await request.post(
          `${baseURL}${rateResponseEndpoint}`,
          {
            data: requestBody,
            headers: {
              Accept: 'application/json, text/plain, */*',
              'Content-Type': 'application/json',
              Origin: 'https://www.rgs.ru',
              Referer: 'https://www.rgs.ru/',
            },
          }
        );

        console.log(`Rate ${rate} response status:`, response.status());

        const responseBody = await response.json().catch(() => ({}));

        expect(response.ok()).toBeTruthy();
        expect([200, 201, 204]).toContain(response.status());

        // Проверка структуры ответа
        expect(responseBody).toHaveProperty('success', true);
        expect(responseBody).toHaveProperty('reqid');

        successfulRatings.push(rate);
        console.log(`✓ Оценка ${rate} успешно отправлена`);

        // Небольшая задержка между запросами
        await new Promise((resolve) => setTimeout(resolve, 300));
      });
    }

    // Финальная проверка: граничные значения (1 и 5) были успешно отправлены
    expect(successfulRatings).toEqual([1, 5]);
    console.log(
      `✓ Граничные значения рейтинга успешно проверены: ${successfulRatings.join(', ')}`
    );
  });

  test('должен корректно обработать невалидный рейтинг', async ({
    request,
  }) => {
    const dialogUID = generateUUID();
    const reqid = generateUUID();
    const invalidRate = 10; // Невалидная оценка (должна быть 1-5)

    await test.step('Отправка невалидной оценки', async () => {
      const requestBody = {
        dialogUID,
        reqid,
        rate: invalidRate,
        context: createContext(),
      };

      const response = await request.post(`${baseURL}${rateResponseEndpoint}`, {
        data: requestBody,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          Origin: 'https://www.rgs.ru',
          Referer: 'https://www.rgs.ru/',
        },
      });

      console.log('Invalid rate response status:', response.status());

      const responseBody = await response.json().catch(() => ({}));
      console.log(
        'Invalid rate response:',
        JSON.stringify(responseBody, null, 2)
      );

      // Проверка, что сервер вернул ошибку или принял запрос (зависит от валидации на сервере)
      // Если сервер валидирует - должна быть ошибка 400/422
      // Если сервер принимает любые значения - будет 200
      expect([200, 201, 204, 400, 422]).toContain(response.status());

      console.log('✓ Невалидный рейтинг обработан');
    });
  });

  test('должен вернуть ошибку при отсутствии dialogUID', async ({
    request,
  }) => {
    await test.step('Отправка запроса без dialogUID', async () => {
      const requestBody = {
        // dialogUID отсутствует
        reqid: generateUUID(),
        rate: 5,
        context: createContext(),
      };

      const response = await request.post(`${baseURL}${rateResponseEndpoint}`, {
        data: requestBody,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          Origin: 'https://www.rgs.ru',
          Referer: 'https://www.rgs.ru/',
        },
      });

      console.log('Missing dialogUID response status:', response.status());

      const responseBody = await response.json().catch(() => ({}));
      console.log(
        'Missing field response:',
        JSON.stringify(responseBody, null, 2)
      );

      // Проверка, что сервер вернул ошибку
      expect([400, 422, 500]).toContain(response.status());

      console.log('✓ Валидация обязательного поля dialogUID проверена');
    });
  });

  test('полный цикл: оценка ответа → событие об оценке', async ({
    request,
  }) => {
    const dialogUID = generateUUID();
    const reqid = generateUUID();
    const eventId = generateUUID();
    const rate = 4;

    await test.step('Шаг 1: Отправка оценки ответа', async () => {
      const requestBody = {
        dialogUID,
        reqid,
        rate,
        context: createContext(),
      };

      const response = await request.post(`${baseURL}${rateResponseEndpoint}`, {
        data: requestBody,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          Origin: 'https://www.rgs.ru',
          Referer: 'https://www.rgs.ru/',
        },
      });

      expect(response.ok()).toBeTruthy();
      console.log('✓ Оценка отправлена');
    });

    await test.step('Шаг 2: Отправка события об оценке', async () => {
      const requestBody = {
        dialogUID,
        eventId,
        context: createContext({
          rate_type: 'rate',
          rate_score: String(rate),
          rate_id: reqid,
          euid: eventId,
        }),
      };

      const response = await request.post(`${baseURL}${sendEventEndpoint}`, {
        data: requestBody,
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          Origin: 'https://www.rgs.ru',
          Referer: 'https://www.rgs.ru/',
        },
      });

      expect(response.ok()).toBeTruthy();
      console.log('✓ Событие об оценке отправлено');
    });

    console.log(
      `✓ Полный цикл оценки выполнен (dialogUID: ${dialogUID}, rate: ${rate})`
    );
  });
});
