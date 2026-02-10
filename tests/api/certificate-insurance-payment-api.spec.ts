import { test, expect } from '@playwright/test';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function formatDateYYYYMMDD(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function randomDigits(length: number) {
  let s = '';
  for (let i = 0; i < length; i++) s += String(Math.floor(Math.random() * 10));
  return s;
}

function buildMultipartBody(params: {
  boundary: string;
  fieldsJson: string;
  fileFieldName: string;
  fileName: string;
  fileMimeType: string;
  fileBuffer: Buffer;
}): Buffer {
  const { boundary, fieldsJson, fileFieldName, fileName, fileMimeType, fileBuffer } =
    params;

  const parts: Buffer[] = [];

  // fields
  parts.push(
    Buffer.from(
      `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="fields"\r\n\r\n` +
        `${fieldsJson}\r\n`,
      'utf8'
    )
  );

  // file[]
  parts.push(
    Buffer.from(
      `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="${fileFieldName}"; filename="${fileName}"\r\n` +
        `Content-Type: ${fileMimeType}\r\n\r\n`,
      'utf8'
    )
  );
  parts.push(fileBuffer);
  parts.push(Buffer.from('\r\n', 'utf8'));

  // end
  parts.push(Buffer.from(`--${boundary}--\r\n`, 'utf8'));

  return Buffer.concat(parts);
}

function findApplicationNumber(value: unknown): string | null {
  const seen = new Set<unknown>();

  const walk = (v: unknown): string | null => {
    if (v == null) return null;
    if (typeof v === 'string') {
      // Часто используется формат C-123 / I-123 и т.п.
      if (/^[A-Z]-\d+$/.test(v)) return v;
      // Иногда номер может быть просто числом в строке
      if (/^\d{6,}$/.test(v)) return v;
      return null;
    }
    if (typeof v !== 'object') return null;
    if (seen.has(v)) return null;
    seen.add(v);

    if (Array.isArray(v)) {
      for (const item of v) {
        const found = walk(item);
        if (found) return found;
      }
      return null;
    }

    for (const [, child] of Object.entries(v as Record<string, unknown>)) {
      const found = walk(child);
      if (found) return found;
    }
    return null;
  };

  return walk(value);
}

test.describe('API - ФНС (Справка об оплате страховых взносов)', () => {
  test('должен создать заявку и вернуть её номер', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_fns_${timestamp}@test.test`;

    // Минимальный png (1x1) для поля file[]
    const tinyPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/6X6m1cAAAAASUVORK5CYII=';
    const tinyPng = Buffer.from(tinyPngBase64, 'base64');

    const fields = {
      service: { code: '33f7eb60-b928-4886-9d13-6d1c7a7d2556' },
      category: { code: '8b6b8818-6edd-4a1e-adec-e521ca72b566' },
      email: uniqueEmail,
      certificatePayment: {
        certificateType: 'Справка об уплате страховых взносов',
        payerLastName: 'тест',
        payerMiddleName: 'тест',
        payerFirstName: 'тест',
        payerBirthday: '24-10-1995',
        payerInn: `123456789${randomDigits(3)}`,
        payerPassport: '6012 345667',
        payerPassportDate: formatDateYYYYMMDD(new Date(2010, 9, 25)), // 2010-10-25
        payerPhone: '+7 (998) 989-89-89',
        payerPolicyDate: '24-10-1995',
        payerPolicyNumber: '12345678',
        payerPolicySeries: '123456789',
        isInsuredPerson: 'false',
        insuredPersonLastName: 'тест',
        insuredPersonFirstName: 'тест',
        insuredPersonBirthday: '24-10-1995',
        insuredPersonInn: `123455555${randomDigits(3)}`,
        insuredPersonPassport: '6014 567897',
        insuredPersonPassportDate: formatDateYYYYMMDD(new Date(2025, 9, 24)), // 2025-10-24
        reportingYear: '2025',
        typeGettingDocuments: 'email',
        amountPaidInsurance: '20000',
        countTaxRequests: '0',
      },
      region: {
        code: '-',
        title: '-',
        client: {
          cityPhoneNumber: '+7 (998) 989-89-89',
          email: uniqueEmail,
          lastName: 'тест',
          firstName: 'тест',
          middleName: 'тест',
        },
      },
      wayAddressing: { code: 'site' },
      facility: { code: 'siteMobileApp' },
    };

    const boundary = `----WebKitFormBoundary${timestamp.toString(16)}${Math.random()
      .toString(16)
      .slice(2)}`;

    const multipartBody = buildMultipartBody({
      boundary,
      fieldsJson: JSON.stringify(fields),
      fileFieldName: 'file[]',
      fileName: `test-${timestamp}.png`,
      fileMimeType: 'image/png',
      fileBuffer: tinyPng,
    });

    const response = await request.post('/api/v2/rgs/appeal/request', {
      data: multipartBody,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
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
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const body = await response.json().catch(async () => {
      const text = await response.text();
      throw new Error(`Ответ не JSON. Status=${response.status()} body=${text}`);
    });

    const applicationNumber = findApplicationNumber(body);
    expect(applicationNumber, `Не найден номер заявки в ответе: ${JSON.stringify(body)}`).toBeTruthy();
  });

  test('должен создать заявку для застрахованного плательщика (isInsuredPerson=true)', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_fns_insured_${timestamp}@test.test`;

    // Минимальный png (1x1) для поля file[]
    const tinyPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/6X6m1cAAAAASUVORK5CYII=';
    const tinyPng = Buffer.from(tinyPngBase64, 'base64');

    // Payload максимально близкий к curl из задачи
    const fields = {
      service: { code: '33f7eb60-b928-4886-9d13-6d1c7a7d2556' },
      category: { code: '8b6b8818-6edd-4a1e-adec-e521ca72b566' },
      email: uniqueEmail,
      certificatePayment: {
        certificateType: 'Справка об уплате страховых взносов',
        payerLastName: 'тест',
        payerMiddleName: 'тест',
        payerFirstName: 'тест',
        payerBirthday: '24-10-1999',
        payerInn: `123456789${randomDigits(3)}`, // 12 цифр
        payerPassport: '6015 567890',
        payerPassportDate: '2010-01-24',
        payerPhone: '+7 (989) 898-98-99',
        payerPolicyDate: '24-10-2025',
        payerPolicyNumber: '123456789',
        payerPolicySeries: '123456789',
        isInsuredPerson: 'true',
        reportingYear: '2026',
        typeGettingDocuments: 'taxService',
        amountPaidInsurance: '56789',
        countTaxRequests: '0',
      },
      region: {
        code: '-',
        title: '-',
        client: {
          cityPhoneNumber: '+7 (989) 898-98-99',
          email: uniqueEmail,
          lastName: 'тест',
          firstName: 'тест',
          middleName: 'тест',
        },
      },
      wayAddressing: { code: 'site' },
      facility: { code: 'siteMobileApp' },
    };

    const boundary = `----WebKitFormBoundary${timestamp.toString(16)}${Math.random()
      .toString(16)
      .slice(2)}`;

    const multipartBody = buildMultipartBody({
      boundary,
      fieldsJson: JSON.stringify(fields),
      fileFieldName: 'file[]',
      fileName: `fns-insured-${timestamp}.png`,
      fileMimeType: 'image/png',
      fileBuffer: tinyPng,
    });

    const response = await request.post('/api/v2/rgs/appeal/request', {
      data: multipartBody,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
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
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const body = await response.json().catch(async () => {
      const text = await response.text();
      throw new Error(`Ответ не JSON. Status=${response.status()} body=${text}`);
    });

    const applicationNumber = findApplicationNumber(body);
    expect(
      applicationNumber,
      `Не найден номер заявки в ответе: ${JSON.stringify(body)}`
    ).toBeTruthy();
  });

  test('должен создать заявку для ребёнка (без паспорта/ИНН)', async ({
    request,
  }) => {
    const timestamp = Date.now();
    const uniqueEmail = `test_fns_child_${timestamp}@test.test`;

    // Минимальный png (1x1) для поля file[]
    const tinyPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/6X6m1cAAAAASUVORK5CYII=';
    const tinyPng = Buffer.from(tinyPngBase64, 'base64');

    const fields = {
      service: { code: '33f7eb60-b928-4886-9d13-6d1c7a7d2556' },
      category: { code: '8b6b8818-6edd-4a1e-adec-e521ca72b566' },
      email: uniqueEmail,
      certificatePayment: {
        certificateType: 'Справка об уплате страховых взносов',
        payerLastName: 'тест',
        payerMiddleName: 'тест',
        payerFirstName: 'тест',
        payerBirthday: '24-10-1995',
        payerInn: `123456789${randomDigits(3)}`,
        payerPassport: '6012 567890',
        payerPassportDate: '2008-10-24',
        payerPhone: '+7 (989) 898-98-98',
        payerPolicyDate: '24-10-2025',
        payerPolicyNumber: '123456789',
        payerPolicySeries: '123456789',
        isInsuredPerson: 'false',
        insuredPersonLastName: 'тест',
        insuredPersonMiddleName: 'тест',
        insuredPersonFirstName: 'тест',
        // "Ребёнок": без паспорт/ИНН полей у insuredPerson
        insuredPersonBirthday: '24-10-2018',
        reportingYear: '2026',
        typeGettingDocuments: 'email',
        amountPaidInsurance: '45678',
        countTaxRequests: '0',
      },
      region: {
        code: '-',
        title: '-',
        client: {
          cityPhoneNumber: '+7 (989) 898-98-98',
          email: uniqueEmail,
          lastName: 'тест',
          firstName: 'тест',
          middleName: 'тест',
        },
      },
      wayAddressing: { code: 'site' },
      facility: { code: 'siteMobileApp' },
    };

    const boundary = `----WebKitFormBoundary${timestamp.toString(16)}${Math.random()
      .toString(16)
      .slice(2)}`;

    const multipartBody = buildMultipartBody({
      boundary,
      fieldsJson: JSON.stringify(fields),
      fileFieldName: 'file[]',
      fileName: `fns-child-${timestamp}.png`,
      fileMimeType: 'image/png',
      fileBuffer: tinyPng,
    });

    const response = await request.post('/api/v2/rgs/appeal/request', {
      data: multipartBody,
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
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
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
    });

    // Детальное логирование при ошибке для отладки параллельного выполнения
    if (response.status() !== 200) {
      const errorText = await response.text().catch(() => 'Не удалось прочитать ответ');
      console.error(`[Тест: ребенок] Ошибка API: Status=${response.status()}, Body=${errorText.substring(0, 500)}`);
    }

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const body = await response.json().catch(async () => {
      const text = await response.text();
      throw new Error(`Ответ не JSON. Status=${response.status()} body=${text}`);
    });

    const applicationNumber = findApplicationNumber(body);
    expect(
      applicationNumber,
      `Не найден номер заявки в ответе: ${JSON.stringify(body)}`
    ).toBeTruthy();
  });
});

