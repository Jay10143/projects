import { test, expect } from '@playwright/test';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function formatDatetimeYYYYMMDDHHmmss(d: Date) {
  // Формат, который ожидает API: "YYYY-MM-DD HH:mm:ss"
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function extractUrlFromResponse(body: any): string {
  // Ожидаемый контракт: { success: true, url: "https://..." }
  if (body && typeof body.url === 'string' && body.url.startsWith('http')) {
    return body.url;
  }

  // На случай, если API начнёт возвращать поле с другим именем
  const candidates = [
    body?.link,
    body?.redirectUrl,
    body?.data?.url,
    body?.data?.link,
  ].filter((v: unknown) => typeof v === 'string' && (v as string).startsWith('http')) as string[];

  if (candidates.length > 0) return candidates[0];

  throw new Error(
    `Не удалось извлечь ссылку из ответа save-client: ${JSON.stringify(body)}`
  );
}

test.describe('API - Risky (save/check client)', () => {
  const apiBaseURL = 'https://www-api.rgs.ru';

  test('полный цикл: save → check → переход по ссылке → 404 при невалидном ID', async ({
    request,
  }) => {
    // Используем уникальный quotationId, чтобы не конфликтовать с параллельными прогонами
    const quotationId = Math.floor(Date.now() / 1000) % 1_000_000_000;

    // expirationDatetime: ставим значение на 1 час раньше текущего времени
    const expirationDatetime = formatDatetimeYYYYMMDDHHmmss(
      new Date(Date.now() - 60 * 60 * 1000)
    );

    // 1) POST https://www-api.rgs.ru/api/v1/rgs/risky/save-client
    const saveResponse = await request.post(
      `${apiBaseURL}/api/v1/rgs/risky/save-client`,
      {
        data: {
          quotationId,
          expirationDatetime,
        },
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      }
    );

    // Обычно возвращает 201 Created
    expect([200, 201]).toContain(saveResponse.status());
    const saveBody = await saveResponse.json().catch(() => ({}));

    expect(saveBody).toHaveProperty('success', true);
    const linkUrl = extractUrlFromResponse(saveBody);

    // 2) GET https://www-api.rgs.ru/api/v1/rgs/risky/check-client/ (тело: { quotationId: "..." })
    const checkResponse = await request.fetch(
      `${apiBaseURL}/api/v1/rgs/risky/check-client/`,
      {
        method: 'GET',
        data: {
          quotationId: String(quotationId),
        },
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      }
    );

    expect(checkResponse.status()).toBe(200);
    const checkBody = await checkResponse.json().catch(() => ({}));
    // Обычно возвращает { success: true, status: "valid"|"expired"|... }
    expect(checkBody).toHaveProperty('success', true);

    // 3) Проверить, что при заходе на ссылку получаем 200 OK
    const linkResponse = await request.get(linkUrl);
    expect(linkResponse.status()).toBe(200);

    // 4) При некорректном quotationId в ссылке получаем 404
    const url = new URL(linkUrl);
    if (url.searchParams.has('quotationId')) {
      url.searchParams.set('quotationId', '000000001');
    } else {
      // На случай, если quotationId станет частью path (например /.../12345)
      url.pathname = url.pathname.replace(/\b\d+\b/, '000000001');
    }

    const invalidResponse = await request.get(url.toString());
    expect(invalidResponse.status()).toBe(404);
  });
});

