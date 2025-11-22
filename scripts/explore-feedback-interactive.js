const { chromium } = require('@playwright/test');

async function exploreFeedback() {
  const browser = await chromium.launch({ headless: false, slowMo: 500 });
  const page = await browser.newPage();
  
  console.log('🔍 Интерактивное исследование страницы /feedback...\n');
  
  await page.goto('https://www.rgs.ru/feedback', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);
  
  console.log('✅ Страница загружена');
  
  // Прокручиваем вниз
  console.log('\n📜 Прокручиваем страницу вниз...');
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let totalHeight = 0;
      const distance = 100;
      const timer = setInterval(() => {
        window.scrollBy(0, distance);
        totalHeight += distance;
        if (totalHeight >= document.body.scrollHeight) {
          clearInterval(timer);
          resolve();
        }
      }, 100);
    });
  });
  
  await page.waitForTimeout(2000);
  
  // Снова прокручиваем вверх
  console.log('📜 Прокручиваем вверх...');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);
  
  // Ищем все поля и кнопки
  console.log('\n🔎 Анализируем все элементы на странице:\n');
  
  // Все текстовые поля
  const allInputs = await page.locator('input').all();
  console.log(`📝 Всего input элементов: ${allInputs.length}`);
  for (let i = 0; i < allInputs.length; i++) {
    const input = allInputs[i];
    const type = await input.getAttribute('type').catch(() => '');
    const placeholder = await input.getAttribute('placeholder').catch(() => '');
    const name = await input.getAttribute('name').catch(() => '');
    const visible = await input.isVisible().catch(() => false);
    
    if (visible) {
      console.log(`  ${i + 1}. type="${type}", placeholder="${placeholder}", name="${name}"`);
    }
  }
  
  // Все кнопки и клика
  console.log('\n🔘 Кликабельные элементы:');
  const allButtons = await page.locator('button, div[role="button"], [class*="button"]').all();
  for (let i = 0; i < Math.min(allButtons.length, 20); i++) {
    const btn = allButtons[i];
    const text = await btn.textContent().catch(() => '');
    const visible = await btn.isVisible().catch(() => false);
    
    if (visible && text.trim()) {
      console.log(`  ${i + 1}. "${text.trim()}"`);
    }
  }
  
  // Поиск специфичных элементов
  console.log('\n🎯 Поиск специфичных элементов верификации:');
  
  const phoneConfirmation = await page.locator('.phone-confirmation').count();
  console.log(`  .phone-confirmation: ${phoneConfirmation}`);
  
  const getCodeText = await page.locator(':has-text("Получить код")').count();
  console.log(`  :has-text("Получить код"): ${getCodeText}`);
  
  const emailVerification = await page.locator('[class*="verification"], [class*="confirm"]').count();
  console.log(`  [class*="verification"]: ${emailVerification}`);
  
  // Проверяем HTML код страницы
  console.log('\n🔍 Поиск в HTML коде:');
  const html = await page.content();
  
  if (html.includes('Получить код')) {
    console.log('  ✅ Текст "Получить код" найден в HTML!');
    // Находим контекст
    const match = html.match(/.{0,200}Получить код.{0,200}/i);
    if (match) {
      console.log(`  📋 Контекст: ${match[0]}`);
    }
  } else {
    console.log('  ❌ Текст "Получить код" НЕ найден в HTML');
  }
  
  if (html.includes('phone-confirmation')) {
    console.log('  ✅ Класс "phone-confirmation" найден в HTML!');
    const match = html.match(/.{0,200}phone-confirmation.{0,200}/i);
    if (match) {
      console.log(`  📋 Контекст: ${match[0]}`);
    }
  } else {
    console.log('  ❌ Класс "phone-confirmation" НЕ найден в HTML');
  }
  
  // Делаем скриншот
  await page.screenshot({ path: 'scripts/screenshots/feedback-full-analysis.png', fullPage: true });
  console.log('\n📸 Скриншот сохранен: scripts/screenshots/feedback-full-analysis.png');
  
  console.log('\n⏸️  Браузер остается открытым 30 секунд для ручного осмотра...');
  console.log('💡 Подсказка: попробуйте вручную найти поле email и кнопку "Получить код"');
  
  await page.waitForTimeout(30000);
  
  await browser.close();
}

exploreFeedback().catch(console.error);


