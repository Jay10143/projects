const { chromium } = require('@playwright/test');

/**
 * Анализ проблемных страниц для понимания их структуры
 */

async function analyzePage(url, pageName) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log(`\n${'='.repeat(80)}`);
  console.log(`📄 Анализ: ${pageName}`);
  console.log(`🔗 URL: ${url}`);
  console.log('='.repeat(80));
  
  try {
    // Загружаем страницу
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    
    console.log(`\n✅ HTTP Status: ${response.status()}`);
    console.log(`📍 Final URL: ${page.url()}`);
    
    // Ждем разные состояния
    console.log(`\n⏳ Ожидание загрузки...`);
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {
      console.log('⚠️  networkidle не достигнут за 15s');
    });
    
    await page.waitForTimeout(3000);
    
    // Анализируем контент
    const bodyText = await page.locator('body').textContent();
    console.log(`\n📝 Контент body: ${bodyText ? bodyText.length : 0} символов`);
    
    if (bodyText && bodyText.length > 0) {
      const preview = bodyText.substring(0, 200).trim();
      console.log(`📋 Превью: "${preview}..."`);
    }
    
    // Проверяем HTML
    const html = await page.content();
    console.log(`📄 HTML размер: ${html.length} символов`);
    
    // Проверяем основные элементы
    const h1Count = await page.locator('h1').count();
    const h2Count = await page.locator('h2').count();
    const linksCount = await page.locator('a').count();
    const imagesCount = await page.locator('img').count();
    
    console.log(`\n🏗️  Структура страницы:`);
    console.log(`   H1: ${h1Count}`);
    console.log(`   H2: ${h2Count}`);
    console.log(`   Links: ${linksCount}`);
    console.log(`   Images: ${imagesCount}`);
    
    // Проверяем на ошибки
    const has404 = html.includes('404') || html.includes('Page not found');
    const has500 = html.includes('500') || html.includes('Internal Server Error');
    const hasError = html.toLowerCase().includes('error');
    
    console.log(`\n🔍 Проверка на ошибки:`);
    console.log(`   404: ${has404 ? '❌ ДА' : '✅ НЕТ'}`);
    console.log(`   500: ${has500 ? '❌ ДА' : '✅ НЕТ'}`);
    console.log(`   Generic Error: ${hasError ? '⚠️  ДА' : '✅ НЕТ'}`);
    
    // Проверяем iframe
    const iframeCount = await page.locator('iframe').count();
    console.log(`\n🖼️  Iframes: ${iframeCount}`);
    
    if (iframeCount > 0) {
      console.log('   ⚠️  Страница может загружать контент через iframe!');
    }
    
    // Проверяем скрипты
    const scripts = await page.locator('script').count();
    console.log(`\n📜 Scripts: ${scripts}`);
    
    // Ждем 5 секунд чтобы посмотреть страницу визуально
    console.log(`\n👁️  Ждем 5 секунд для визуального осмотра...`);
    await page.waitForTimeout(5000);
    
    // Скриншот
    await page.screenshot({ path: `scripts/screenshots/${pageName.replace(/[^a-zA-Z0-9]/g, '_')}.png`, fullPage: true });
    console.log(`📸 Скриншот сохранен: scripts/screenshots/${pageName.replace(/[^a-zA-Z0-9]/g, '_')}.png`);
    
  } catch (error) {
    console.error(`\n❌ Ошибка: ${error.message}`);
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log('🔍 АНАЛИЗ ПРОБЛЕМНЫХ СТРАНИЦ\n');
  
  const problematicPages = [
    { url: 'https://www.rgs.ru/about/raskrytie-informatsii', name: '8. Раскрытие информации' },
    { url: 'https://www.rgs.ru/about/kontakty', name: '9. Контакты' },
    { url: 'https://www.rgs.ru/support/information/work', name: '11. Информация о работе с обращениями' },
    { url: 'https://www.rgs.ru/products/private_person/health/life', name: '31. Страхование жизни и здоровья' },
  ];
  
  for (const pageInfo of problematicPages) {
    await analyzePage(pageInfo.url, pageInfo.name);
    console.log(`\n${'='.repeat(80)}\n`);
  }
  
  console.log('\n✅ Анализ завершен! Проверьте скриншоты в scripts/screenshots/');
}

main().catch(console.error);

