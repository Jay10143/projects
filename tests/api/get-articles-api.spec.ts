import { test, expect } from '@playwright/test';

const baseURL = 'https://www-bxapi.rgs.ru';

test.describe('API - bxapi/prosto', () => {
  test('GET /bxapi/prosto/getArticles возвращает 200 OK', async ({ request }) => {
    const response = await request.get(`${baseURL}/bxapi/prosto/getArticles`);

    expect(response.status()).toBe(200);
  });

  test('GET /bxapi/prosto/getAuthor/list возвращает 200 OK', async ({ request }) => {
    const response = await request.get(`${baseURL}/bxapi/prosto/getAuthor/list`);

    expect(response.status()).toBe(200);
  });
});
