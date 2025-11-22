const { chromium } = require('@playwright/test');

/**
 * Детальный анализ проблемных страниц
 */

async function inspectPage(url, pageName) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log(`\n${'='.repeat(80)}`);
  console.log(`📄 Анализ: ${pageName}`);
  console.log(`🔗 URL: ${url}\n`);
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    console.log('✅ Страница загружена (domcontentloaded)');
    
    // Ждем networkidle
    try {
      await page.waitForLoadState('networkidle', { timeout: 15000 });
      console.log('✅ NetworkIdle достигнут');
    } catch (e) {
      console.log('⚠️  NetworkIdle не достигнут за 15s');
    }
    
    // Даем время на рендеринг
    await page.waitForTimeout(3000);
    
    // Проверяем URL (может быть редирект)
    const currentURL = page.url();
    if (currentURL !== url) {
      console.log(`🔄 РЕДИРЕКТ: ${currentURL}`);
    }
    
    // Проверяем title
    const title = await page.title();
    console.log(`📌 Title: "${title}"`);
    
    // Проверяем body
    const bodyText = await page.locator('body').textContent();
    const textLength = bodyText ? bodyText.length : 0;
    console.log(`📝 Body текст: ${textLength} символов`);
    
    if (textLength < 100) {
      console.log('⚠️  МАЛО КОНТЕНТА! Проверяем что на странице...');
      
      // Смотрим что есть на странице
      const elements = {
        h1: await page.locator('h1').count(),
        h2: await page.locator('h2').count(),
        links: await page.locator('a').count(),
        buttons: await page.locator('button').count(),
        forms: await page.locator('form').count(),
        images: await page.locator('img').count(),
        divs: await page.locator('div').count(),
      };
      
      console.log('📊 Элементы на странице:');
      console.log(`   H1: ${elements.h1}`);
      console.log(`   H2: ${elements.h2}`);
      console.log(`   Ссылки: ${elements.links}`);
      console.log(`   Кнопки: ${elements.buttons}`);
      console.log(`   Формы: ${elements.forms}`);
      console.log(`   Изображения: ${elements.images}`);
      console.log(`   DIV: ${elements.divs}`);
      
      // Проверяем iframe
      const iframes = await page.locator('iframe').count();
      if (iframes > 0) {
        console.log(`\n🖼️  Найдено ${iframes} iframe(s) - контент может быть внутри!`);
      }
      
      // Проверяем есть ли ошибки в консоли
      const logs = [];
      page.on('console', msg => logs.push(msg.text()));
      await page.waitForTimeout(1000);
      
      if (logs.length > 0) {
        console.log(`\n📋 Console logs (последние 5):`);
        logs.slice(-5).forEach(log => console.log(`   ${log}`));
      }
    } else {
      console.log('✅ Контент загружен нормально');
      
      // Показываем первые 200 символов
      console.log(`📝 Первые 200 символов: "${bodyText.substring(0, 200).replace(/\s+/g, ' ')}..."`);
    }
    
    // Ждем чтобы можно было визуально посмотреть
    console.log('\n⏸️  Пауза 5 секунд для визуального осмотра...');
    await page.waitForTimeout(5000);
    
  } catch (error) {
    console.error(`❌ Ошибка: ${error.message}`);
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log('🔍 Детальный анализ проблемных страниц\n');
  
  const pages = [
    { url: 'https://www.rgs.ru/about/raskrytie-informatsii', name: '8. Раскрытие информации' },
    { url: 'https://www.rgs.ru/about/kontakty', name: '9. Контакты' },
    { url: 'https://www.rgs.ru/about/rabota-s-obrascheniyami', name: '11. Информация о работе с обращениями' },
    { url: 'https://www.rgs.ru/auto/osago', name: '19. ОСАГО' },
    { url: 'https://www.rgs.ru/life', name: '31. Страхование жизни и здоровья' },
  ];
  
  for (const pageInfo of pages) {
    await inspectPage(pageInfo.url, pageInfo.name);
  }
  
  console.log('\n✅ Анализ завершен!');
}

main().catch(console.error);

