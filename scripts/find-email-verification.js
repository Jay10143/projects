const { chromium } = require('@playwright/test');

async function findEmailVerification() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Ищем функциональность верификации email на сайте РГС...\n');
  
  const pagesToCheck = [
    'https://www.rgs.ru/feedback',
    'https://www.rgs.ru/products',
    'https://www.rgs.ru/about/kontakty',
    'https://www.rgs.ru/auto/osago',
  ];
  
  for (const url of pagesToCheck) {
    try {
      console.log(`\n📄 Проверяем: ${url}`);
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(3000);
      
      // Ищем элементы верификации
      const getCodeButtons = await page.locator(':has-text("Получить код")').all();
      const phoneConfirmation = await page.locator('.phone-confirmation').all();
      
      if (getCodeButtons.length > 0 || phoneConfirmation.length > 0) {
        console.log(`✅ НАЙДЕНО! Элементы верификации обнаружены:`);
        console.log(`   - Кнопок "Получить код": ${getCodeButtons.length}`);
        console.log(`   - Элементов .phone-confirmation: ${phoneConfirmation.length}`);
        
        await page.screenshot({ 
          path: `scripts/screenshots/verification-found-${url.replace(/[^a-zA-Z0-9]/g, '_')}.png`,
          fullPage: true 
        });
        
        console.log(`📸 Скриншот сохранен`);
        
        // Ждем для визуального осмотра
        console.log('👁️  Ждем 10 секунд для визуального осмотра...');
        await page.waitForTimeout(10000);
        
        break;
      } else {
        console.log('❌ Элементы верификации не найдены');
      }
    } catch (error) {
      console.log(`⚠️  Ошибка при проверке: ${error.message}`);
    }
  }
  
  await browser.close();
  console.log('\n✅ Поиск завершен');
}

findEmailVerification().catch(console.error);


