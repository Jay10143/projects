const { chromium } = require('@playwright/test');

async function analyzeFeedbackPage() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Анализ страницы /feedback для email верификации...\n');
  
  try {
    await page.goto('https://www.rgs.ru/feedback', { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(3000);
    
    // Ищем email input
    const emailInputs = await page.locator('input[type="email"], input[name*="email"], input[placeholder*="mail"]').all();
    console.log(`📧 Email inputs найдено: ${emailInputs.length}`);
    for (let i = 0; i < emailInputs.length; i++) {
      const input = emailInputs[i];
      const placeholder = await input.getAttribute('placeholder').catch(() => '');
      const name = await input.getAttribute('name').catch(() => '');
      const classes = await input.getAttribute('class').catch(() => '');
      console.log(`  ${i + 1}. placeholder="${placeholder}", name="${name}", class="${classes}"`);
    }
    
    // Ищем кнопку "Получить код"
    const getCodeButtons = await page.locator('button:has-text("Получить код"), div:has-text("Получить код"), [class*="phone-confirmation"]').all();
    console.log(`\n🔘 Кнопки "Получить код" найдено: ${getCodeButtons.length}`);
    for (let i = 0; i < getCodeButtons.length; i++) {
      const btn = getCodeButtons[i];
      const text = await btn.textContent().catch(() => '');
      const classes = await btn.getAttribute('class').catch(() => '');
      console.log(`  ${i + 1}. text="${text.trim()}", class="${classes}"`);
    }
    
    // Ищем поле для кода
    const codeInputs = await page.locator('input[placeholder*="код"], input[name*="code"], input[type="text"]').all();
    console.log(`\n🔑 Code inputs найдено: ${codeInputs.length}`);
    for (let i = 0; i < Math.min(codeInputs.length, 5); i++) {
      const input = codeInputs[i];
      const placeholder = await input.getAttribute('placeholder').catch(() => '');
      const name = await input.getAttribute('name').catch(() => '');
      console.log(`  ${i + 1}. placeholder="${placeholder}", name="${name}"`);
    }
    
    // Ищем кнопку подтверждения
    const confirmButtons = await page.locator('button:has-text("Подтвердить"), button:has-text("Отправить"), button[type="submit"]').all();
    console.log(`\n✅ Кнопки подтверждения найдено: ${confirmButtons.length}`);
    for (let i = 0; i < Math.min(confirmButtons.length, 3); i++) {
      const btn = confirmButtons[i];
      const text = await btn.textContent().catch(() => '');
      console.log(`  ${i + 1}. text="${text.trim()}"`);
    }
    
    // Делаем скриншот
    await page.screenshot({ path: 'scripts/screenshots/feedback-page.png', fullPage: true });
    console.log('\n📸 Скриншот сохранен: scripts/screenshots/feedback-page.png');
    
    // Ждем 5 секунд для визуального осмотра
    console.log('\n👁️  Ждем 5 секунд для визуального осмотра...');
    await page.waitForTimeout(5000);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await browser.close();
  }
}

analyzeFeedbackPage().catch(console.error);


