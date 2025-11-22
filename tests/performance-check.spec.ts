import { test, expect, Page } from '@playwright/test';

/**
 * Специальный тест для проверки производительности проблемных страниц
 */

test.describe('Performance Check - Подозрительные страницы', () => {
  
  test('Тест 4: Правила страхования - Измерение производительности', async ({ page, browserName }: { page: Page; browserName: string }) => {
    const url = 'https://www.rgs.ru/about/dokumenty/pravila-strakhovaniya-i-strakhovye-tarify';
    
    console.log(`\n🌐 [${browserName}] Загрузка: ${url}`);
    
    const startTime = Date.now();
    
    try {
      // Пытаемся загрузить с разными стратегиями
      console.log(`⏰ [${browserName}] Начало загрузки: ${new Date().toISOString()}`);
      
      await page.goto(url, { 
        waitUntil: 'domcontentloaded', 
        timeout: 120000 
      });
      
      const domContentLoadedTime = Date.now() - startTime;
      console.log(`✅ [${browserName}] DOMContentLoaded: ${domContentLoadedTime}ms`);
      
      // Проверяем networkidle
      try {
        await page.waitForLoadState('networkidle', { timeout: 30000 });
        const networkIdleTime = Date.now() - startTime;
        console.log(`✅ [${browserName}] NetworkIdle: ${networkIdleTime}ms`);
      } catch (e) {
        // Предупреждение скрыто
      }
      
      // Проверяем что страница реально загрузилась
      const bodyText = await page.locator('body').textContent();
      const hasContent = bodyText && bodyText.length > 100;
      
      const totalTime = Date.now() - startTime;
      console.log(`📊 [${browserName}] Общее время: ${totalTime}ms`);
      console.log(`📝 [${browserName}] Контент загружен: ${hasContent ? 'ДА' : 'НЕТ'} (${bodyText?.length || 0} символов)`);
      
      // Проверяем заголовки
      const h1Count = await page.locator('h1').count();
      const h1Text = await page.locator('h1').first().textContent().catch(() => 'НЕТ H1');
      console.log(`📌 [${browserName}] H1 заголовков: ${h1Count}, текст: "${h1Text}"`);
      
      // Проверяем специфичный контент для этой страницы
      const hasRulesContent = bodyText?.toLowerCase().includes('правил') || 
                             bodyText?.toLowerCase().includes('страхован');
      console.log(`🎯 [${browserName}] Релевантный контент (правила/страхование): ${hasRulesContent ? 'ДА' : 'НЕТ'}`);
      
      // Тест должен быть успешным только если страница реально загрузилась
      expect(hasContent, 'Страница должна содержать контент').toBe(true);
      expect(totalTime, 'Страница грузится слишком долго! Возможно БАГ производительности').toBeLessThan(60000);
      
    } catch (error) {
      const totalTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`❌ [${browserName}] ОШИБКА после ${totalTime}ms: ${errorMessage}`);
      throw error;
    }
  });

  test('Тест 27: Досудебные претензии - Измерение производительности', async ({ page, browserName }: { page: Page; browserName: string }) => {
    const url = 'https://www.rgs.ru/about/dosudebnye-pretenzii';
    
    console.log(`\n🌐 [${browserName}] Загрузка: ${url}`);
    
    const startTime = Date.now();
    
    try {
      console.log(`⏰ [${browserName}] Начало загрузки: ${new Date().toISOString()}`);
      
      await page.goto(url, { 
        waitUntil: 'domcontentloaded', 
        timeout: 120000 
      });
      
      const domContentLoadedTime = Date.now() - startTime;
      console.log(`✅ [${browserName}] DOMContentLoaded: ${domContentLoadedTime}ms`);
      
      try {
        await page.waitForLoadState('networkidle', { timeout: 30000 });
        const networkIdleTime = Date.now() - startTime;
        console.log(`✅ [${browserName}] NetworkIdle: ${networkIdleTime}ms`);
      } catch (e) {
        // Предупреждение скрыто
      }
      
      const bodyText = await page.locator('body').textContent();
      const hasContent = bodyText && bodyText.length > 100;
      
      const totalTime = Date.now() - startTime;
      console.log(`📊 [${browserName}] Общее время: ${totalTime}ms`);
      console.log(`📝 [${browserName}] Контент загружен: ${hasContent ? 'ДА' : 'НЕТ'} (${bodyText?.length || 0} символов)`);
      
      const h1Count = await page.locator('h1').count();
      const h1Text = await page.locator('h1').first().textContent().catch(() => 'НЕТ H1');
      console.log(`📌 [${browserName}] H1 заголовков: ${h1Count}, текст: "${h1Text}"`);
      
      const hasRelevantContent = bodyText?.toLowerCase().includes('претензи') || 
                                 bodyText?.toLowerCase().includes('досудебн');
      console.log(`🎯 [${browserName}] Релевантный контент (претензии/досудебн): ${hasRelevantContent ? 'ДА' : 'НЕТ'}`);
      
      expect(hasContent, 'Страница должна содержать контент').toBe(true);
      expect(totalTime, 'Страница грузится слишком долго! Возможно БАГ производительности').toBeLessThan(60000);
      
    } catch (error) {
      const totalTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`❌ [${browserName}] ОШИБКА после ${totalTime}ms: ${errorMessage}`);
      throw error;
    }
  });
});

